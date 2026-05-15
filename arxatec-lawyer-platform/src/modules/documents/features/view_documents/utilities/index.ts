import { RouteHelpers } from "@/routes/routes";
import { VIEW, type View } from "../types";
import { toast } from "sonner";
import {
  Home,
  Server,
  Trash2,
  type LucideIcon,
  HardDrive,
  Brain,
  ListCheck,
  FileText,
  Banknote,
} from "lucide-react";

import { inferMimeTypeFromExtensionPath } from "@/utilities/file_mime";

export { inferMimeTypeFromExtensionPath as inferMimeTypeFromFileName } from "@/utilities/file_mime";

const MODULE_TO_SLUG: Record<View, string> = {
  [VIEW.UNIT]: "unidad",
  [VIEW.TRASH]: "papelera",
  [VIEW.CASES]: "casos",
  [VIEW.TASKS]: "tareas",
  [VIEW.ASSISTANT]: "asistente",
  [VIEW.FINANCES]: "finanzas",
  [VIEW.GOOGLE_DRIVE]: "google-drive",
  [VIEW.ONE_DRIVE]: "one-drive",
};

const SLUG_TO_MODULE: Record<string, View> = Object.fromEntries(
  Object.entries(MODULE_TO_SLUG).map(([module, slug]) => [slug, module])
) as Record<string, View>;

export const moduleToSlug = (module: View): string => {
  return MODULE_TO_SLUG[module] || module;
};

export const slugToModule = (slug: string): View | undefined => {
  return SLUG_TO_MODULE[slug];
};

export const getDocumentRoute = (
  workspaceId: string,
  module: View,
  folderId?: string | null
): string => {
  const slug = moduleToSlug(module);
  return RouteHelpers.viewDocument(workspaceId!, slug, folderId || "");
};

export const getModuleDisplayName = (module: View): string => {
  const moduleNames: Record<View, string> = {
    unit: "Mi unidad",
    trash: "Papelera",
    cases: "Casos",
    tasks: "Tareas",
    finances: "Finanzas",
    assistant: "Asistente",
    "google-drive": "Google Drive",
    "one-drive": "OneDrive",
  };

  return moduleNames[module] || "Documentos";
};

export const getModuleDisplayIcon = (module: View): LucideIcon => {
  const moduleNames: Record<View, LucideIcon> = {
    main: Home,
    unit: Server,
    cases: FileText,
    tasks: ListCheck,
    finances: Banknote,
    assistant: Brain,
    trash: Trash2,
    "google-drive": HardDrive,
    "one-drive": HardDrive,
  };

  return moduleNames[module] || "Documentos";
};

const GENERIC_BLOB_TYPES = new Set([
  "",
  "application/octet-stream",
  "binary/octet-stream",
]);

function normalizeMime(raw: string | undefined): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  return raw.split(";")[0]?.trim().toLowerCase();
}

/**
 * MIME efectivo para un preview descargado como blob (cabecera a menudo genérica en proxies).
 */
export function resolveBlobPreviewMimeType(
  contentTypeHeader: string | undefined,
  fileName: string,
  knownMimeType?: string
): string {
  const fromHeader = normalizeMime(contentTypeHeader);
  if (fromHeader && !GENERIC_BLOB_TYPES.has(fromHeader)) {
    return fromHeader;
  }

  const fromDrive = normalizeMime(knownMimeType);
  if (fromDrive && !GENERIC_BLOB_TYPES.has(fromDrive)) {
    return fromDrive;
  }

  return (
    inferMimeTypeFromExtensionPath(fileName) ??
    fromHeader ??
    "application/octet-stream"
  );
}

export const handleDownload = async (url: string, fileName?: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName || "documento";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error(error);
    toast.error("Error al descargar el archivo");
  }
};
