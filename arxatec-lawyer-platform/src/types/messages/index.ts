export const ACTOR = {
  CLIENT: "client",
  LAWYER: "lawyer",
} as const;

export type MessageActor = typeof ACTOR.CLIENT | typeof ACTOR.LAWYER;

export interface Message {
  id: string;
  service_id: string;
  content: string;
  sent_by: typeof ACTOR.CLIENT | typeof ACTOR.LAWYER;
  is_read: boolean;
  created_at: Date;
  sent_name: string;
}
