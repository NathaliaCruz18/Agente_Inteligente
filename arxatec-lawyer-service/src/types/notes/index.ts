export interface Note {
  id: string;
  title?: string | null;
  content: string;
  created_at: Date;
}
