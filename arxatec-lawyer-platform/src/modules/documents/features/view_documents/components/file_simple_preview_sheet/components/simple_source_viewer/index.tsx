import React, { useEffect, useState } from "react";
import { Skeleton, StatusMessage } from "arxatec-ui";
import { FileCode } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { inferMimeTypeFromFileName } from "../../../../utilities";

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

function effectiveMimeType(file: File): string {
  const t = file.type.trim().toLowerCase();
  if (t && t !== "application/octet-stream" && t !== "binary/octet-stream") {
    return t;
  }
  return inferMimeTypeFromFileName(file.name) ?? t;
}

interface Props {
  file: File;
}

export const SimpleSourceViewer: React.FC<Props> = ({ file }) => {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setContent(null);

    file
      .text()
      .then((text) => {
        if (!cancelled) {
          setContent(text);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoading(false);
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo leer el contenido del archivo",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const language = getLanguageFromFile(effectiveMimeType(file), file.name);

  return (
    <div className="relative h-full w-full overflow-auto bg-accent">
      {loading && (
        <div className="absolute inset-0 z-10 flex min-h-0">
          <Skeleton className="h-full w-full min-h-full rounded-none" />
        </div>
      )}
      {error && (
        <div className="absolute inset-0 z-10 flex min-h-0 bg-background">
          <StatusMessage
            title="No se pudo cargar el código"
            description={error}
            icon={FileCode}
            classNameCard="h-full w-full flex-col items-center justify-center"
            classNameIconCard="mx-auto"
            classNameDescription="text-center w-full max-w-sm"
            classNameTitle="text-center w-full"
            color="white"
          />
        </div>
      )}
      {content != null && !loading && !error && (
        <div className="h-full min-h-full overflow-auto bg-[#282c34] rounded-md">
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
      )}
    </div>
  );
};
