import {
  Badge,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "arxatec-ui";
import { FileText, PencilIcon, Trash2Icon } from "lucide-react";
import { EntityRoleIcon, EntityRoleLabel, type Entity } from "@/types";
import { useState } from "react";
import { RemoveEntityDialog, UpdateEntitySheet } from "../../..";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components";

interface Props {
  entity: Entity;
}

export const CardEntity: React.FC<Props> = ({ entity }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [selectEntityId, setSelectEntityId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const Icon = EntityRoleIcon[entity.rol];
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            key={entity.id}
            className="bg-accent border border-border rounded-md h-fit w-full  cursor-pointer flex flex-col justify-start items-start break-inside-avoid pb-2"
            onClick={() => {
              setIsOpen(true);
              setSelectEntityId(entity.id);
            }}
          >
            <div className="flex items-start justify-between gap-3 px-2 pt-2">
              <Badge className="gap-2 bg-border text-foreground">
                <Icon className="size-4" />
                {EntityRoleLabel[entity.rol]}
              </Badge>
            </div>

            <div className="mt-2 px-2">
              <div className="text-sm font-semibold text-left w-full">
                {entity.name}
              </div>
              <p className=" text-sm text-muted-foreground text-left w-full">
                {entity.description}.
              </p>
            </div>

            {entity.alias.length > 0 && (
              <div className="mt-4 flex flex-col px-2">
                <div className="text-xs text-muted-foreground w-full text-left">
                  Alias:
                </div>
                <div className=" flex flex-wrap gap-2">
                  {entity.alias.map((alias) => (
                    <Badge
                      className="bg-border text-foreground text-xs "
                      key={alias}
                    >
                      <span className="truncate text-xs max-w-[150px]">
                        {alias}
                      </span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {entity.references.length > 0 && (
              <div className="mt-4 flex flex-col px-2">
                <div className="text-xs text-muted-foreground text-left">
                  Referencias ({entity.references.length}):
                </div>
                <div className="flex items-center flex-wrap gap-2">
                  {entity.references.map((reference) => (
                    <button
                      key={reference.file_id}
                      className="flex items-center gap-1 hover:bg-border px-2 py-1 w-fit rounded-md cursor-pointer max-w-[150px]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewFileId(reference.file_id);
                        setPreviewOpen(true);
                      }}
                    >
                      <FileText className="size-3 shrink-0 text-muted-foreground" />
                      <span className="text-xs text-left truncate">
                        {reference.file_name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent>
          <ContextMenuItem
            onClick={() => {
              setIsOpen(true);
              setSelectEntityId(entity.id);
            }}
          >
            <PencilIcon className="size-4" />
            <span>Editar entidad</span>
          </ContextMenuItem>
          <ContextMenuItem
            variant="destructive"
            onClick={() => {
              setIsRemoveOpen(true);
              setSelectEntityId(entity.id);
            }}
          >
            <Trash2Icon className="size-4" />
            <span>Eliminar entidad</span>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <UpdateEntitySheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        id={selectEntityId!}
      />
      <RemoveEntityDialog
        id={selectEntityId!}
        open={isRemoveOpen}
        onOpenChange={setIsRemoveOpen}
      />
      <FilePreviewSheet
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        id={previewFileId!}
      />
    </>
  );
};
