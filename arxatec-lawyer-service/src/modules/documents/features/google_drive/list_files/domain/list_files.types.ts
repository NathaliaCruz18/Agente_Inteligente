export interface DriveFileListItem {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
}

export interface DriveListFilesResult {
  files: DriveFileListItem[];
  nextPageToken?: string;
}
