import { module_file } from '../../../generated/client';
import {
  MODULES_FILES,
  type ModuleFiles,
  type PersistedModuleFiles,
} from '../../../types';

const MODULE_FILE_TO_PRISMA = {
  [MODULES_FILES.UNIT]: 'unit',
  [MODULES_FILES.CASES]: 'cases',
  [MODULES_FILES.TASKS]: 'tasks',
  [MODULES_FILES.ASSISTANT]: 'assistant',
  [MODULES_FILES.FINANCES]: 'finances',
  [MODULES_FILES.CONTACTS]: 'contacts',
  [MODULES_FILES.TRASH]: 'unit', // excepción controlada: TRASH no existe en Prisma y por compatibilidad se persiste como unit
} as const satisfies Record<ModuleFiles, module_file>;

const PRISMA_TO_MODULE_FILE = {
  unit: MODULES_FILES.UNIT,
  cases: MODULES_FILES.CASES,
  tasks: MODULES_FILES.TASKS,
  assistant: MODULES_FILES.ASSISTANT,
  finances: MODULES_FILES.FINANCES,
  contacts: MODULES_FILES.CONTACTS,
} as const satisfies Record<module_file, PersistedModuleFiles>;

export const toPrismaModuleFile = (moduleFile: ModuleFiles): module_file =>
  MODULE_FILE_TO_PRISMA[moduleFile];

export const fromPrismaModuleFile = (
  moduleFile: module_file,
): PersistedModuleFiles => PRISMA_TO_MODULE_FILE[moduleFile];