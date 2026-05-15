import type { ModuleFiles } from '../../types';
import { MODULES_FILES } from '../../types';

/**
 * S3 key prefix for user document folders: `private/users/{userId}/folders/...`.
 * UNIT and TRASH share the unit tree (see toPrismaModuleFile); other modules use root/{module}.
 */
export function buildUserFolderStoragePrefix(
  userId: string,
  module: ModuleFiles,
  folderId?: string,
): string {
  let base: string;
  switch (module) {
    case MODULES_FILES.UNIT:
    case MODULES_FILES.TRASH:
      base = `private/users/${userId}/folders/unit`;
      break;
    case MODULES_FILES.CASES:
    case MODULES_FILES.TASKS:
    case MODULES_FILES.ASSISTANT:
    case MODULES_FILES.FINANCES:
    case MODULES_FILES.CONTACTS:
      base = `private/users/${userId}/folders/root/${module}`;
      break;
    default: {
      const _exhaustive: never = module;
      return _exhaustive;
    }
  }
  return folderId ? `${base}/${folderId}` : base;
}
