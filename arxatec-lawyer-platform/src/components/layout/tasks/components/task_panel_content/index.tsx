import { useState, useEffect } from "react";
import { useTaskLayoutContext } from "../../context";
import {
  AsyncBoundary,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
  ScrollArea,
  type IconName,
} from "arxatec-ui";
import {
  Ellipsis,
  PanelLeftClose,
  Pencil,
  PlusIcon,
  Trash2,
} from "lucide-react";
import { CreateSpaceDialog, DeleteSpaceDialog, UpdateSpaceDialog } from "..";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { useTasksParams } from "@/modules/tasks/hooks";
import { CreateTaskSheet } from "@/modules/tasks/features/view_tasks/components";
import { EmptyState, ErrorState, LoadingState } from "./components";

export const TasksPanelContent = () => {
  const [openCreateSpaceDialog, setOpenCreateSpaceDialog] = useState(false);
  const [openUpdateSpaceDialog, setOpenUpdateSpaceDialog] = useState(false);
  const [openDeleteSpaceDialog, setOpenDeleteSpaceDialog] = useState(false);
  const [openCreateTaskDialog, setOpenCreateTaskDialog] = useState(false);
  const { togglePanel, spacesData, spacesIsPending, spacesIsError } =
    useTaskLayoutContext();
  const navigate = useNavigate();
  const { workspaceId, spaceId } = useTasksParams();

  useEffect(() => {
    if (
      spacesData?.spaces &&
      spacesData.spaces.length > 0 &&
      !spaceId &&
      workspaceId
    ) {
      const firstSpace = spacesData.spaces[0];
      if (firstSpace?.id) {
        navigate(RouteHelpers.viewTask(workspaceId, firstSpace.id));
      }
    }
  }, [spacesData, spaceId, navigate, workspaceId]);

  return (
    <>
      <ScrollArea className="h-full">
        <div className=" flex flex-col">
          <div className="px-2 pt-2">
            <Button
              variant="secondary"
              className="mb-2 flex xl:hidden w-fit size-7 items-center justify-center"
              onClick={togglePanel}
            >
              <PanelLeftClose className="size-4" />
            </Button>

            <Button
              size="sm"
              className="w-full "
              onClick={() => setOpenCreateTaskDialog(true)}
            >
              <PlusIcon />
              Crear nueva tarea
            </Button>
          </div>
          <div className="px-2 mt-2">
            <div className="flex items-center gap-2 justify-between">
              <p className="text-xs text-muted-foreground uppercase tracking-wide ">
                Espacios
              </p>
              <Button
                size="sm"
                variant="ghost"
                className="size-7"
                onClick={() => setOpenCreateSpaceDialog(true)}
              >
                <PlusIcon />
              </Button>
            </div>
            <AsyncBoundary
              isLoading={spacesIsPending}
              isError={spacesIsError}
              data={spacesData?.spaces}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
              EmptyComponent={<EmptyState />}
            >
              {(spaces) => (
                <>
                  {spaces.map((space) => (
                    <div
                      key={space.id}
                      role="button"
                      tabIndex={0}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-0.5 text-sm transition-colors group cursor-pointer ${
                        space.id === spaceId
                          ? "bg-secondary text-secondary-foreground hover:bg-secondary/80 font-medium"
                          : "hover:bg-accent hover:text-accent-foreground font-normal"
                      }`}
                      onClick={() => {
                        navigate(RouteHelpers.viewTask(workspaceId!, space.id));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(
                            RouteHelpers.viewTask(workspaceId!, space.id)
                          );
                        }
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          name={space.icon as IconName}
                          className="size-4"
                        />
                        {space.name}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="size-7 group-hover:opacity-100 opacity-0 transition-opacity duration-300"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Ellipsis className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setOpenUpdateSpaceDialog(true)}
                          >
                            <Pencil className="size-4" />
                            Editar espacio
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setOpenDeleteSpaceDialog(true)}
                          >
                            <Trash2 className="size-4" />
                            Eliminar espacio
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </>
              )}
            </AsyncBoundary>
          </div>
        </div>
      </ScrollArea>
      <CreateSpaceDialog
        open={openCreateSpaceDialog}
        setOpen={setOpenCreateSpaceDialog}
      />
      <UpdateSpaceDialog
        open={openUpdateSpaceDialog}
        setOpen={setOpenUpdateSpaceDialog}
      />
      <DeleteSpaceDialog
        open={openDeleteSpaceDialog}
        setOpen={setOpenDeleteSpaceDialog}
      />
      <CreateTaskSheet
        open={openCreateTaskDialog}
        setOpen={setOpenCreateTaskDialog}
      />
    </>
  );
};
