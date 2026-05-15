import { z } from 'zod';

export const MODULES_FILES = {
  UNIT: 'unit',
  CASES: 'cases',
  TASKS: 'tasks',
  ASSISTANT: 'assistant',
  TRASH: 'trash',
  FINANCES: 'finances',
  CONTACTS: 'contacts',
} as const;

export const FILE_TYPE = {
  FOLDER: 'folder',
  FILE: 'file',
} as const;

export type FileType = (typeof FILE_TYPE)[keyof typeof FILE_TYPE];
export type ModuleFiles = (typeof MODULES_FILES)[keyof typeof MODULES_FILES];
export type PersistedModuleFiles = Exclude<
  ModuleFiles,
  typeof MODULES_FILES.TRASH
>;

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export const JsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.record(JsonValueSchema),
    z.array(JsonValueSchema),
  ]),
);

export interface DocumentBlock {
  id: string;
  type: string;
  content: JsonValue;
  attributes?: Record<string, JsonValue>;
}

export type DocumentSchema = JsonValue;