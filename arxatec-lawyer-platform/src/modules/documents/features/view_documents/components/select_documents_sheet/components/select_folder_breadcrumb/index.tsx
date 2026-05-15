import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "arxatec-ui";
import { useSelectDocumentsContext } from "../../context";

export const SelectFolderBreadcrumb = () => {
  const { folders, setFolders, setFolderId } = useSelectDocumentsContext();

  const handleClick = (id: string | null, idx: number) => {
    setFolders((prev) => prev.slice(0, idx + 1));
    setFolderId(id);
  };

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {folders.map((folder, idx) => (
          <React.Fragment key={`${folder.name}-${idx}`}>
            <BreadcrumbItem onClick={() => handleClick(folder.id, idx)}>
              <BreadcrumbLink className="text-sm">{folder.name}</BreadcrumbLink>
            </BreadcrumbItem>
            {idx < folders.length - 1 && <BreadcrumbSeparator />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
