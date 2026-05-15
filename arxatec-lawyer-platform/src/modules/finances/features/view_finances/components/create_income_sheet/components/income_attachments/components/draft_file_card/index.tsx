import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";
import { formatBytes } from "@/utilities";
import { Ellipsis, FileText, Trash2 } from "lucide-react";

export interface DraftFileCardProps {
  file: File;
  onRemove: () => void;
  disabled?: boolean;
}

export function DraftFileCard({
  file,
  onRemove,
  disabled = false,
}: DraftFileCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <div
        className="gap-2 rounded-md border overflow-hidden bg-card relative cursor-pointer"
        onClick={() => setPreviewOpen(true)}
      >
        <div className="flex h-[150px] w-full items-center justify-center bg-muted/50 mb-2 [&_svg]:size-12 [&_svg]:text-muted-foreground">
          <IconType mimeType={file.type || "application/octet-stream"} />
        </div>
        <div className="px-2 pb-2">
          <p className="text-sm truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(file.size)}
          </p>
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

      <FileSimplePreviewSheet
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        file={file}
      />
    </>
  );
}
