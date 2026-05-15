import { getModuleDisplayName } from "../../../../utilities";

export const FOLDERS_CONSTANT = (module: string) => [
  {
    name: getModuleDisplayName(module),
    id: null,
  },
];

export const VIEW_TRASH_CONSTANT = {
  active: false,
  type: null,
  id: null,
};
