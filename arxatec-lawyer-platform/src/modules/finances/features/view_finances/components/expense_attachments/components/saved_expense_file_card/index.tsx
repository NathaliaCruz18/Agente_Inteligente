import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components/file_preview_sheet";
import type { FinanceLinkedFile } from "@/types/finances";
import { formatBytes } from "@/utilities";
import { Ellipsis, FileText, Trash2 } from "lucide-react";

export interface SavedExpenseFileCardProps {
  file: FinanceLinkedFile;
  onRemove: () => void;
  disabled?: boolean;
}

export function SavedExpenseFileCard({
  file,
  onRemove,
  disabled = false,
}: SavedExpenseFileCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const mime = file.mime_type || "application/octet-stream";
  const size = file.size ?? 0;

  return (
    <>
      <div
        className="gap-2 rounded-md border overflow-hidden bg-card relative cursor-pointer"
        onClick={() => setPreviewOpen(true)}
      >
        <div className="flex h-[150px] w-full items-center justify-center bg-muted/50 mb-2 [&_svg]:size-12 [&_svg]:text-muted-foreground">
          <IconType mimeType={mime} />
        </div>
        <div className="px-2 pb-2">
          <p className="text-sm truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">{formatBytes(size)}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="size-7 absolute top-2 right-4">
            <Button size="sm" variant="ghost">
              <Ellipsis className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => setPreviewOpen(true)}
              disabled={disabled}
            >
              <FileText className="size-4" />
              Ver documento
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              disabled={disabled}
            >
              <Trash2 className="size-4" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <FilePreviewSheet
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        id={file.id}
      />
    </>
  );
}
