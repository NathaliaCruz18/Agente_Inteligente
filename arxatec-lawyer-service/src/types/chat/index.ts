import { ActorType } from '../user';

export interface Message {
  id: string;
  content: string;
  sent_by: ActorType;
  is_read: boolean;
  created_at: Date;
  sent_name: string;
}
