export interface OneDriveFileListItem {
  id: string;
  name: string;
  mimeType: string;
  isFolder: boolean;
  size?: number;
  lastModifiedDateTime?: string;
  webUrl?: string;
}

export interface OneDriveListFilesResult {
  files: OneDriveFileListItem[];
  skipToken?: string;
}
