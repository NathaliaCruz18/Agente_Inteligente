export interface OneDriveFileMetadata {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
  lastModifiedDateTime?: string;
  webUrl?: string;
  parentReference?: { id?: string; path?: string };
  isFolder: boolean;
}

export interface MicrosoftTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
}
