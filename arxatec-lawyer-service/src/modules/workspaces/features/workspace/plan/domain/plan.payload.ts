export type WorkspaceWithPlanResponse = {
  id: string;
  public_id: string;
  name: string;
  avatar: string | null;
  storage_used: string;
  storage_limit: string;
  created_at: Date;
  updated_at: Date;
  plan: {
    code: string;
    name: string;
    credits_limit: string;
    storage_limit: string;
    max_users: number;
  } | null;
  subscription_status: string | null;
  current_period_start: Date | null;
  current_period_end: Date | null;
  credits: {
    tokens_used: string;
    credits_used: number;
    credits_limit: number;
    credits_remaining: number;
  };
};
