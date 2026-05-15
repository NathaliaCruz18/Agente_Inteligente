import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "arxatec-ui";
import { useViewFilesContext } from "../../context";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getDocumentRoute } from "../../../../utilities";
import { VIEW } from "../../../../types";
import { useDocumentsParams } from "@/modules/documents/hooks";

export const FolderBreadcrumb = () => {
  const navigate = useNavigate();
  const { folders, setFolders, setFolderId } = useViewFilesContext();
  const { workspaceId } = useDocumentsParams();
  const [searchParams] = useSearchParams();

  const handleClick = (id: string | null, idx: number) => {
    setFolders((prev) => prev.slice(0, idx + 1));
    setFolderId(id);
    const route = getDocumentRoute(
      workspaceId!,
      VIEW.GOOGLE_DRIVE,
      id || undefined
    );
    const accountId = searchParams.get("account_id");
    navigate(accountId ? `${route}?account_id=${accountId}` : route);
  };

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {folders.map((folder, idx) => (
          <React.Fragment key={folder.id}>
            <BreadcrumbItem onClick={() => handleClick(folder.id, idx)}>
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
