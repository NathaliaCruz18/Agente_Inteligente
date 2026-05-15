import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import {
  FilePreviewSheet,
  IconType,
} from "@/modules/documents/features/view_documents/components";
import { formatBytes } from "@/utilities";
import { Ellipsis, FileText, Loader2, Trash2 } from "lucide-react";
import type { TaskAttachment } from "@/types";
import { useState } from "react";

interface Props {
  attachment: TaskAttachment;
  onDelete: () => void;
  canDelete?: boolean;
  isDeleting?: boolean;
}

export const AttachmentCard: React.FC<Props> = ({
  attachment,
  onDelete,
  canDelete = true,
  isDeleting = false,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className="gap-2 rounded-md border overflow-hidden bg-card relative cursor-pointer">
      <div onClick={() => setPreviewOpen(true)}>
        <div className="flex h-[150px] w-full items-center justify-center bg-muted/50 mb-2 [&_svg]:size-12 [&_svg]:text-muted-foreground">
          <IconType
            mimeType={attachment.mime_type ?? "application/octet-stream"}
          />
        </div>
        <div className="px-2 pb-2">
          <p className="text-sm truncate">{attachment.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(attachment.size ?? 0)}
          </p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className=" absolute top-2 right-2">
          <Button size="sm" variant="ghost" className="size-7">
            <Ellipsis className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => setPreviewOpen(true)}
            disabled={!canDelete}
          >
            <FileText className="size-4" />
            Ver documento
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={onDelete}
            disabled={!canDelete}
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <FilePreviewSheet
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        id={attachment.id}
      />
    </div>
  );
};
