import type { FileType } from "@/types";
import type { View } from "../../../../types";
import type { RefObject } from "react";
import type { OneDriveListResponse } from "../../services";

export type FoldersProps = { name: string; id: string | null }[];

export type SetFoldersProps = React.Dispatch<
  React.SetStateAction<FoldersProps>
>;

export type SelectedItemsProps = {
  id: string;
  type: FileType;
}[];

export type SetSelectedItemsProps = React.Dispatch<
  React.SetStateAction<SelectedItemsProps>
>;

export type FolderIdProps = string | null;

export type SetFolderIdProps = React.Dispatch<
  React.SetStateAction<FolderIdProps>
>;

export interface ViewFilesContextValue {
  folders: FoldersProps;
  selectedItems: SelectedItemsProps;
  folderId: FolderIdProps;
  selectableRef: RefObject<HTMLDivElement | null>;
  module: View;
  data: OneDriveListResponse | undefined;
  isPending: boolean;
  isError: boolean;
  microsoftAccountId: string | undefined;
  search: string;
  handleSearch: (value: string) => void;

  setFolders: SetFoldersProps;
  setSelectedItems: SetSelectedItemsProps;
  setFolderId: SetFolderIdProps;
  setModule: React.Dispatch<React.SetStateAction<View>>;
}
