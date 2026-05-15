import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { MODULE } from "@/types";
import { FileUp, FolderPlus, FolderUp, HardDrive, Plus } from "lucide-react";
import { useState } from "react";
import { CreateFolderDialog } from "../create_folder_dialog";
import {
  useFilePicker,
  useFolderPicker,
  useUploadFolderQueue,
  useUploadQueue,
} from "@/modules/documents/features/view_documents/hooks";
import {
  CustomToastLoad,
  SelectDocumentsSheet,
  UploadFilesToast,
} from "@/modules/documents/features/view_documents/components";
import { useCaseDocumentsContext } from "../../context";

interface Props {
  id: string;
}
export const AddNew: React.FC<Props> = ({ id }) => {
  const { refresh } = useCaseDocumentsContext();
  const [openCreateFolderDialog, setOpenCreateFolderDialog] = useState(false);
  const [openSelectDocumentsDialog, setOpenSelectDocumentsDialog] =
    useState(false);
  const { uploadFiles, uploadingFiles } = useUploadQueue();
  const { uploadingFolders, uploadFolder } = useUploadFolderQueue();
  const { openFolderPicker } = useFolderPicker({
    onFolderSelected: (files) => {
      uploadFolder(files, MODULE.CASES, id);
    },
  });

  const { openFilePicker } = useFilePicker({
    multiple: true,
    onFilesSelected: (files) => {
      uploadFiles(files, MODULE.CASES, id);
    },
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild className="w-full md:w-auto">
          <Button size="sm" className="w-full md:w-auto px-6! ">
            <Plus />
            Agregar nuevo
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[250px]" align="end">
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
            onClick={() => setOpenSelectDocumentsDialog(true)}
          >
            <HardDrive className="size-4" />
            Mis archivos
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateFolderDialog
        open={openCreateFolderDialog}
        setOpen={setOpenCreateFolderDialog}
        id={id}
      />
      <SelectDocumentsSheet
        open={openSelectDocumentsDialog}
        onOpenChange={setOpenSelectDocumentsDialog}
        targetFolderId={id}
        onImportSuccess={refresh}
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
