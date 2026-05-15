import React, { useState } from "react";
import type { AssistantMessageFile } from "@/types";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components/file_preview_sheet";
import { MarkdownContent } from "../markdown_content";

interface Props {
  content: string;
  messageFiles?: AssistantMessageFile[];
}

export const Message: React.FC<Props> = ({ content, messageFiles }) => {
  const [simplePreviewOpen, setSimplePreviewOpen] = useState(false);
  const [simplePreviewFile, setSimplePreviewFile] = useState<File | null>(null);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);

  const handleOpenPreview = (messageFile: AssistantMessageFile) => {
    const fileId = messageFile.file.id ?? messageFile.file_id;

    if (fileId) {
      setPreviewFileId(fileId);
      return;
    }

    if (messageFile.local_file) {
      setSimplePreviewFile(messageFile.local_file);
      setSimplePreviewOpen(true);
    }
  };

  return (
    <>
      <div className="flex space-x-3 items-start mb-4">
        <div className="flex-col flex-1">
          <div className="flex-1 min-w-0 flex justify-end">
            <div className="w-fit">
              {messageFiles && messageFiles.length > 0 && (
                <div className="max-w-[520px] mb-1">
                  <div className="flex gap-1 justify-end flex-wrap">
                    {messageFiles.map((messageFile, index) => (
                      <button
                        key={`${messageFile.file.name}-${messageFile.file.id ?? index}`}
                        className="flex rounded-md border border-border bg-muted/70 py-1 pl-1 pr-2 text-xs max-w-[220px] gap-1.5 items-center"
                        title={messageFile.file.name}
                        onClick={() => handleOpenPreview(messageFile)}
                        type="button"
                      >
                        <div className="flex items-center justify-center rounded-md bg-border p-1 size-6">
                          <IconType
                            mimeType={
                              messageFile.file.mime_type ||
                              "application/octet-stream"
                            }
                          />
                        </div>
                        <span className="truncate text-sm">
                          {messageFile.file.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-md bg-accent py-1 px-2.5 relative group w-fit ml-auto">
                <MarkdownContent
                  content={content}
                  className="text-muted-foreground! text-right"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <FileSimplePreviewSheet
        open={simplePreviewOpen}
        onOpenChange={setSimplePreviewOpen}
        file={simplePreviewFile}
      />
      {previewFileId && (
        <FilePreviewSheet
          open={!!previewFileId}
          onOpenChange={(open) => {
            if (!open) setPreviewFileId(null);
          }}
          id={previewFileId}
        />
      )}
    </>
  );
};
