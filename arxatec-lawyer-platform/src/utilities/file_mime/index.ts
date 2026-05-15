import {
  CASE_DOCUMENT_FILE_ASSOCIATIONS,
  MIME_INFERENCE_EXTRA_ASSOCIATIONS,
  type MimeExtensionAssociation,
} from "@/types/file_mime";

const MIME_INFERENCE_ASSOCIATIONS: readonly MimeExtensionAssociation[] = [
  ...CASE_DOCUMENT_FILE_ASSOCIATIONS,
  ...MIME_INFERENCE_EXTRA_ASSOCIATIONS,
];

function flattenAcceptList(
  assoc: readonly MimeExtensionAssociation[],
): string[] {
  const out: string[] = [];
  for (const { mime, extensions } of assoc) {
    out.push(mime);
    for (const ext of extensions) out.push(`.${ext}`);
  }
  return out;
}

export const CASE_DOCUMENT_UPLOAD_ACCEPT_LIST = Object.freeze(
  flattenAcceptList(CASE_DOCUMENT_FILE_ASSOCIATIONS),
) as readonly string[];

function buildBareExtensionToMimeMap(
  assoc: readonly MimeExtensionAssociation[],
): Readonly<Record<string, string>> {
  const m: Record<string, string> = {};
  for (const { mime, extensions } of assoc) {
    for (const ext of extensions) {
      m[ext.toLowerCase()] = mime;
    }
  }
  return m;
}

const BARE_EXTENSION_TO_MIME_CACHE = buildBareExtensionToMimeMap(
  MIME_INFERENCE_ASSOCIATIONS,
);

const DOT_EXTENSION_TO_MIME_CACHE = Object.freeze(
  Object.fromEntries(
    Object.entries(BARE_EXTENSION_TO_MIME_CACHE).map(([bare, mime]) => [
      `.${bare}`,
      mime,
    ]),
  ),
) as Readonly<Record<string, string>>;

export function inferMimeTypeFromExtensionPath(
  fileName: string,
): string | null {
  const lower = fileName.toLowerCase();
  const dot = lower.lastIndexOf(".");
  if (dot < 0) return null;
  return DOT_EXTENSION_TO_MIME_CACHE[lower.slice(dot)] ?? null;
}

export function inferMimeFromBareExtension(
  bareExtension: string,
): string | null {
  const ext = bareExtension.toLowerCase();
  return BARE_EXTENSION_TO_MIME_CACHE[ext] ?? null;
}

export function inferMimeFromFileName(fileName: string): string | null {
  const bare = fileName.split(".").pop()?.toLowerCase();
  return bare ? inferMimeFromBareExtension(bare) : null;
}
