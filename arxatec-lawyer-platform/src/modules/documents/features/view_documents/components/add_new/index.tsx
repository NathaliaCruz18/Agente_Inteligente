import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "arxatec-ui";
import { FilePlus, FileUp, FolderPlus, FolderUp, Plus } from "lucide-react";
import { VIEW } from "../../types";
import {
  useFilePicker,
  useFolderPicker,
  useUploadQueue,
  useUploadFolderQueue,
} from "../../hooks";
import type { View } from "../../types";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFolder } from "../../services";
import {
  CreateFolderDialog,
  AddNewDocumentSheet,
  CustomToastLoad,
  FileConflictDialog,
  UploadFilesToast,
} from "../";

export const AddNew = () => {
  const {
    folderId: paramsFolderId,
    module: paramsModule,
    workspaceId,
  } = useDocumentsParams();
  const folderId = paramsFolderId;
  const module = (paramsModule || VIEW.UNIT) as View;
  const isCloudDriveView =
    module === VIEW.GOOGLE_DRIVE || module === VIEW.ONE_DRIVE;

  const { data: fetchedData } = useQuery({
    queryKey: [
      "documents",
      "folder-id",
      folderId,
      module,
      "conflict-check-full",
    ],
    queryFn: () => getFolder(workspaceId!, module, folderId),
    enabled: !!workspaceId && !!module && !isCloudDriveView,
  });

  const isSync =
    (folderId && fetchedData?.folder?.id === folderId) ||
    (!folderId && !fetchedData?.folder);
  const folderData = isSync ? fetchedData : undefined;

  const [openCreateDocumentDialog, setOpenCreateDocumentDialog] =
    useState(false);
  const [openCreateFolderDialog, setOpenCreateFolderDialog] = useState(false);
  const [openAddNewDocumentSheet, setOpenAddNewDocumentSheet] = useState(false);
  const { uploadFiles, uploadingFiles, conflict } = useUploadQueue();
  const { uploadingFolders, uploadFolder } = useUploadFolderQueue();
  const { openFolderPicker } = useFolderPicker({
    onFolderSelected: (files) => {
      uploadFolder(files, module || VIEW.UNIT, folderId || undefined);
    },
  });

  const { openFilePicker } = useFilePicker({
    multiple: true,
    onFilesSelected: (files) => {
      uploadFiles(
        files,
        (module as View) || VIEW.UNIT,
        folderId || undefined,
        folderData
      );
    },
  });
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          asChild
          className="w-full"
          disabled={isCloudDriveView}
        >
          <Button
            className="w-full px-6!"
            size="sm"
            disabled={isCloudDriveView}
          >
            <Plus />
            Agregar nuevo
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[288px]">
          <DropdownMenuItem
            className="w-full"
            onClick={() => setOpenCreateFolderDialog(true)}
          >
            <FolderPlus className="size-4" />
            Nueva carpeta
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuItem className="w-full" onClick={() => openFilePicker()}>
            <FileUp className="size-4" />
            Subir archivo
          </DropdownMenuItem>

          <DropdownMenuItem
            className="w-full"
            onClick={() => openFolderPicker()}
          >
            <FolderUp className="size-4" />
            Subir carpeta
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="w-full"
            onClick={() => setOpenCreateDocumentDialog(true)}
          >
            <FilePlus className="size-4" />
            Nuevo documento
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateFolderDialog
        open={openCreateFolderDialog}
        setOpen={setOpenCreateFolderDialog}
      />
      <AddNewDocumentSheet
        open={openAddNewDocumentSheet}
        setOpen={setOpenAddNewDocumentSheet}
      />
      <AddNewDocumentSheet
        open={openCreateDocumentDialog}
        setOpen={setOpenCreateDocumentDialog}
      />
      <FileConflictDialog
        open={!!conflict}
        onOpenChange={(open) => !open && conflict?.onResolve("cancel")}
        fileName={conflict?.file.name || ""}
        onReplace={() => conflict?.onResolve("replace")}
        onKeepBoth={() => conflict?.onResolve("keep-both")}
        onCancel={() => conflict?.onResolve("cancel")}
      />

      {uploadingFolders.length > 0 && (
        <CustomToastLoad
          type="folder"
          files={uploadingFolders.map((folder) => ({
            id: folder.id,
            name: `${folder.name} (${folder.uploadedFiles}/${folder.totalFiles})`,
            isPending: folder.isPending,
            isError: folder.isError,
            isSuccess: folder.isSuccess,
          }))}
        />
      )}

      {uploadingFiles.length > 0 && (
        <UploadFilesToast localIds={uploadingFiles.map((f) => f.id)} />
      )}
    </>
  );
};
