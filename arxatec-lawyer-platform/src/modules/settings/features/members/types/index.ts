import type { Guest, WorkspaceRole } from "@/types";

export interface Member {
  id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    profile_image: string | null;
  };
}

export type TableRowItem =
  | (Member & { type: "member" })
  | (Guest & { type: "invitation" });
