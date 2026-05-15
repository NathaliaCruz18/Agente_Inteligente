export interface GetGoogleDriveAccountResponse {
  id: string;
  google_account_id: string;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface GetMicrosoftDriveAccountResponse {
  id: string;
  microsoft_account_id: string;
  email: string | null;
  created_at: string;
  updated_at: string;
}
