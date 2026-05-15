import { useState, type DragEvent } from "react";
import { useFilePicker } from "../use_file_picker";
import { useUploadQueue, type UploadingFile } from "../use_upload_queue";
import { useUploadFolderQueue } from "../use_upload_folder_queue";
import { useFolderPicker } from "../use_folder_picker";
import { VIEW, type View } from "../../types";
import type { GetFolderResponse } from "../../types";

type UploadFilesFn = (
  files: File[],
  module: View,
  folderId?: string,
  existingFilesData?: GetFolderResponse,
  forceReplaceFileId?: string,
) => Promise<void>;

interface FileSystemEntry {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  fullPath: string;
}

interface FileSystemFileEntry extends FileSystemEntry {
  isFile: true;
  isDirectory: false;
  file: (
    successCallback: (file: File) => void,
    errorCallback?: (error: Error) => void,
  ) => void;
}

interface FileSystemDirectoryEntry extends FileSystemEntry {
  isFile: false;
  isDirectory: true;
  createReader: () => FileSystemDirectoryReader;
}

interface FileSystemDirectoryReader {
  readEntries: (
    successCallback: (entries: FileSystemEntry[]) => void,
    errorCallback?: (error: Error) => void,
  ) => void;
}

const traverseFileTree = async (
  entry: FileSystemEntry,
  path: string,
  filesAccumulator: File[],
): Promise<void> => {
  if (entry.isFile) {
    const fileEntry = entry as FileSystemFileEntry;
    return new Promise((resolve) => {
      fileEntry.file((file: File) => {
        const fullPath = path + file.name;
        Object.defineProperty(file, "webkitRelativePath", {
          value: fullPath,
        });
        filesAccumulator.push(file);
        resolve();
      });
    });
  }

  if (entry.isDirectory) {
    const dirEntry = entry as FileSystemDirectoryEntry;
    const dirReader = dirEntry.createReader();

    const entries: FileSystemEntry[] = await new Promise((resolve) => {
      const allEntries: FileSystemEntry[] = [];

      const readEntries = () => {
        dirReader.readEntries((result) => {
          if (result.length === 0) {
            resolve(allEntries);
          } else {
            allEntries.push(...result);
            readEntries();
          }
        });
      };

      readEntries();
    });

    await Promise.all(
      entries.map((e) =>
        traverseFileTree(e, path + entry.name + "/", filesAccumulator),
      ),
    );
  }
};

export const useDragAndDrop = (
  id: string,
  module: View,
  uploadFilesFn?: UploadFilesFn,
) => {
  const [isDragging, setIsDragging] = useState(false);

  const internalQueue = useUploadQueue();
  const uploadFiles = uploadFilesFn ?? internalQueue.uploadFiles;
  const uploadingFiles: UploadingFile[] = uploadFilesFn
    ? []
    : internalQueue.uploadingFiles;
  const { uploadFolder, uploadingFolders } = useUploadFolderQueue();

  const { openFilePicker } = useFilePicker({
    multiple: true,
    onFilesSelected: (files) => {
      uploadFiles(files, module || VIEW.UNIT, id);
    },
  });

  const { openFolderPicker } = useFolderPicker({
    onFolderSelected: (files) => {
      uploadFolder(files, module || VIEW.UNIT, id);
    },
  });

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const items = e.dataTransfer.items;
    const rootFiles: File[] = [];
    const folderFiles: File[] = [];

    if (items) {
      const promises: Promise<void>[] = [];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const entry = item.webkitGetAsEntry
          ? (item.webkitGetAsEntry() as unknown as FileSystemEntry)
          : null;

        if (entry) {
          if (entry.isFile) {
            promises.push(
              new Promise<void>((resolve) => {
                const fileEntry = entry as FileSystemFileEntry;
                fileEntry.file((file: File) => {
                  rootFiles.push(file);
                  resolve();
                });
              }),
            );
          } else if (entry.isDirectory) {
            promises.push(traverseFileTree(entry, "", folderFiles));
          }
        } else if (item.kind === "file") {
          const file = item.getAsFile();
          if (file) rootFiles.push(file);
        }
      }

      await Promise.all(promises);

      if (rootFiles.length > 0) {
        uploadFiles(rootFiles, module || VIEW.UNIT, id);
      }

      if (folderFiles.length > 0) {
        uploadFolder(folderFiles, module || VIEW.UNIT, id);
      }
    } else {
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        uploadFiles(files, module || VIEW.UNIT, id);
      }
    }
  };

  const handleClick = () => openFilePicker();

  return {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleClick,
    openFilePicker,
    openFolderPicker,
    uploadingFolders,
    uploadingFiles,
  };
};