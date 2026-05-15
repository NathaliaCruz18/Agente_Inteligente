import type { FileType } from "@/types";
import type { GetFolderResponse } from "../../../../types";
import type { RefObject } from "react";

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

export type ViewInfoProps = {
  active: boolean;
  type: FileType | null;
  id: string | null;
};

export type SetViewInfoProps = React.Dispatch<
  React.SetStateAction<ViewInfoProps>
>;

export interface ViewTrashContextValue {
  // States
  folders: FoldersProps;
  selectedItems: SelectedItemsProps;
  folderId: FolderIdProps;
  selectableRef: RefObject<HTMLDivElement | null>;
  viewInfo: ViewInfoProps;
  data: GetFolderResponse | undefined;
  isPending: boolean;
  isError: boolean;
  search: string;
  type: FileType | undefined;
  format: string | undefined;

  // Set states
  setFolders: SetFoldersProps;
  setSelectedItems: SetSelectedItemsProps;
  setFolderId: SetFolderIdProps;
  setViewInfo: SetViewInfoProps;
  handleSearch: (value: string) => void;
  handleTypeChange: (value: FileType | undefined) => void;
  handleFormatChange: (value: string | undefined) => void;
}
