export interface ExternalCaseData {
  case: {
    id: string;
    title: string;
    description: string;
    is_public: string;
    created_at: string;
  };
  files: Array<{
    id: string;
    name: string;
    key: string;
    created_at: string;
    mime_type: string;
    size: number;
  }>;
  client: {
    id: string;
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string | null;
    gender?: string;
    birth_date?: string;
    dni?: string | null;
  };
}
