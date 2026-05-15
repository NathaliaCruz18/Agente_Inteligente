import { useQuery } from "@tanstack/react-query";
import { getFileURL } from "../../../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { Skeleton, StatusMessage } from "arxatec-ui";
import { FileCode } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { DocumentFile } from "@/types";

/** Mapeo de MIME types y extensiones a lenguajes de Prism */
const MIME_TO_LANGUAGE: Record<string, string> = {
  "text/javascript": "javascript",
  "application/javascript": "javascript",
  "application/x-javascript": "javascript",
  "text/typescript": "typescript",
  "application/typescript": "typescript",
  "text/jsx": "jsx",
  "text/tsx": "tsx",
  "text/x-python": "python",
  "application/x-python": "python",
  "text/x-java": "java",
  "application/java": "java",
  "text/x-java-source": "java",
  "text/html": "markup",
  "application/xml": "markup",
  "text/xml": "markup",
  "text/css": "css",
  "text/x-c": "c",
  "text/x-c++": "cpp",
  "text/x-csharp": "csharp",
  "application/json": "json",
  "text/json": "json",
  "application/yaml": "yaml",
  "text/yaml": "yaml",
  "text/x-yaml": "yaml",
  "text/markdown": "markdown",
  "text/x-markdown": "markdown",
  "text/x-ruby": "ruby",
  "application/x-ruby": "ruby",
  "text/x-php": "php",
  "application/x-php": "php",
  "text/x-go": "go",
  "text/x-rust": "rust",
  "text/x-swift": "swift",
  "text/x-kotlin": "kotlin",
  "text/x-sql": "sql",
  "application/sql": "sql",
  "text/x-sh": "bash",
  "application/x-sh": "bash",
  "application/x-bash": "bash",
  "text/plain": "plaintext",
};

const EXT_TO_LANGUAGE: Record<string, string> = {
  js: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  py: "python",
  java: "java",
  html: "markup",
  htm: "markup",
  xml: "markup",
  css: "css",
  c: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  cs: "csharp",
  json: "json",
  yaml: "yml",
  yml: "yaml",
  md: "markdown",
  rb: "ruby",
  php: "php",
  go: "go",
  rs: "rust",
  swift: "swift",
  kt: "kotlin",
  kts: "kotlin",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
};

function getLanguageFromFile(mimeType: string, fileName: string): string {
  const mime = mimeType?.toLowerCase() ?? "";
  const langFromMime = MIME_TO_LANGUAGE[mime];
  if (langFromMime) return langFromMime;

  const ext = fileName?.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TO_LANGUAGE[ext] ?? "plaintext";
}

interface Props {
  id: string;
  data: DocumentFile;
}

export const SourceViewer: React.FC<Props> = ({ id, data }) => {
  const { workspaceId } = useDocumentsParams();

  const {
    data: content,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["file-source-content", id],
    queryFn: async () => {
      const url = await getFileURL(workspaceId!, id);
      const res = await fetch(url);
      if (!res.ok)
        throw new Error("No se pudo cargar el contenido del archivo");
      return res.text();
    },
    enabled: !!id && !!workspaceId,
  });

  const language = getLanguageFromFile(data.mime_type, data.name);

  if (isPending) {
    return (
      <div className="p-6 w-full h-full overflow-auto">
        <Skeleton className="w-full h-96 rounded-md" />
      </div>
    );
  }

  if (isError || content == null) {
    return (
      <div className="p-6 h-full">
        <StatusMessage
          title="No se pudo cargar el código"
          description="Comprueba que el archivo sea accesible. Si usas URLs externas (p. ej. S3), puede ser necesario un endpoint en el backend que devuelva el contenido como texto."
          icon={FileCode}
          classNameCard="w-full h-full flex-col items-center justify-center"
          classNameIconCard="mx-auto"
          classNameDescription="text-center w-full max-w-sm"
          classNameTitle="text-center w-full"
          color="white"
        />
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-[#282c34] rounded-md">
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        showLineNumbers
        wrapLongLines
        customStyle={{
          margin: 0,
          padding: "1rem",
          fontSize: "0.875rem",
          lineHeight: 1.6,
          minHeight: "100%",
        }}
        codeTagProps={{
          style: { fontFamily: "ui-monospace, monospace" },
        }}
      >
        {content}
      </SyntaxHighlighter>
    </div>
  );
};
