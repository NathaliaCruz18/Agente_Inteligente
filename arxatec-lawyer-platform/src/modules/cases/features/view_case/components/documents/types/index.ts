import type { Folder, DocumentFile } from "@/types";
import type { createDocumentSchema } from "../schemas";
import type z from "zod";

export type CreateDocumentRequest = z.infer<typeof createDocumentSchema>;

export interface GetFolderResponse {
  folder: Folder | null;
  folders: Folder[];
  files: DocumentFile[];
}
