import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { useClientsParams } from "@/modules/contacts/hooks";
import type { ContactTagFromApi } from "@/modules/contacts/features/view_contacts/services";
import { RouteHelpers } from "@/routes/routes";
import { cn } from "@/utilities";
import { Ellipsis, PenLine, Tag, Trash2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface Props {
  tag: ContactTagFromApi;
  onEdit: () => void;
  onDelete: () => void;
}

export const ContactTagRow: React.FC<Props> = ({ tag, onEdit, onDelete }) => {
  const { workspaceId } = useClientsParams();
  const { pathname } = useLocation();

  const to =
    workspaceId != null
      ? RouteHelpers.viewContactsByTag(workspaceId, tag.id)
      : "#";

  const isActive =
    workspaceId != null &&
    pathname === RouteHelpers.viewContactsByTag(workspaceId, tag.id);

  return (
    <div className="group relative flex w-full items-stretch rounded-md">
      <Link
        to={to}
        className={cn("min-w-0 flex-1", !workspaceId && "pointer-events-none")}
      >
        <Button
          type="button"
          size="sm"
          variant={isActive ? "secondary" : "ghost"}
          className={cn(
            "flex w-full items-center justify-start gap-2 h-auto! py-2 pr-9",
            isActive ? "font-medium" : "font-normal"
          )}
          disabled={!workspaceId}
        >
          {tag.color ? (
            <span
              className="size-3.5 rounded-full border shrink-0"
              style={{ backgroundColor: tag.color }}
              aria-hidden
            />
          ) : (
            <Tag className="size-4 shrink-0 text-muted-foreground" />
          )}
          <div className="flex min-w-0 flex-1 flex-col items-start justify-center">
            <span className="line-clamp-2 text-left text-sm leading-tight">
              {tag.name}
            </span>
          </div>
        </Button>
      </Link>
      {workspaceId ? (
        <div className="absolute right-1 top-1/2 z-10 -translate-y-1/2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="size-7 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <PenLine className="size-4" />
                Editar etiqueta
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="size-4" />
                Eliminar etiqueta
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
    </div>
  );
};
