import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "arxatec-ui";
import { useViewTrashContext } from "../../context";
import { useNavigate } from "react-router-dom";
import { getDocumentRoute } from "../../../../utilities";
import { VIEW } from "../../../../types";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const FolderBreadcrumb = () => {
  const navigate = useNavigate();
  const { folders, setFolders, setFolderId } = useViewTrashContext();
  const { workspaceId } = useDocumentsParams();

  const handleClick = (id: string, idx: number) => {
    setFolders((prev) => prev.slice(0, idx + 1));
    setFolderId(id);
    navigate(getDocumentRoute(workspaceId!, VIEW.TRASH, id));
  };
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {folders.map((folder, idx) => (
          <React.Fragment key={folder.id}>
            <BreadcrumbItem onClick={() => handleClick(folder.id || "", idx)}>
              <BreadcrumbLink className="text-base">
                {folder.name}
              </BreadcrumbLink>
            </BreadcrumbItem>
            {idx < folders.length - 1 && <BreadcrumbSeparator />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
