import {
  BookOpen,
  Eye,
  FileSignature,
  FileText,
  Gavel,
  MoreHorizontal,
  User,
  UserCheck,
  UserCog,
} from "lucide-react";

export interface Entity {
  id: string;
  name: string;
  description: string;
  alias: string[];

  rol: EntityRole;
  created_at: string;
  updated_at: string;

  references: {
    file_id: string;
    file_name?: string | null;
    page?: number | null;
  }[];
}

export const EntityRoles = {
  DEMANDANTE: "DEMANDANTE",
  DEMANDADO: "DEMANDADO",
  JUEZ: "JUEZ",
  FISCAL: "FISCAL",
  TESTIGO: "TESTIGO",
  ABOGADO: "ABOGADO",
  PERITO: "PERITO",
  NOTARIO: "NOTARIO",
  OTRO: "OTRO",
} as const;

export type EntityRole = keyof typeof EntityRoles;

export const EntityRoleLabel = {
  [EntityRoles.DEMANDANTE]: "Demandante",
  [EntityRoles.DEMANDADO]: "Demandado",
  [EntityRoles.JUEZ]: "Juez",
  [EntityRoles.FISCAL]: "Fiscal",
  [EntityRoles.TESTIGO]: "Testigo",
  [EntityRoles.ABOGADO]: "Abogado",
  [EntityRoles.PERITO]: "Perito",
  [EntityRoles.NOTARIO]: "Notario",
  [EntityRoles.OTRO]: "Otro",
} as const;

export const EntityRoleIcon = {
  [EntityRoles.DEMANDANTE]: User,
  [EntityRoles.DEMANDADO]: UserCheck,
  [EntityRoles.JUEZ]: Gavel,
  [EntityRoles.FISCAL]: FileText,
  [EntityRoles.TESTIGO]: Eye,
  [EntityRoles.ABOGADO]: UserCog,
  [EntityRoles.PERITO]: BookOpen,
  [EntityRoles.NOTARIO]: FileSignature,
  [EntityRoles.OTRO]: MoreHorizontal,
};
