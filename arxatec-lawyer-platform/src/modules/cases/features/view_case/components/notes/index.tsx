import { useState } from "react";
import {
  AsyncBoundary,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ScrollArea,
} from "arxatec-ui";
import { FilePlus2, Edit3, Trash2, EllipsisVertical } from "lucide-react";
import {
  CreateNoteSheet,
  UpdateNoteSheet,
  EmptyState,
  ErrorState,
  LoadingState,
  DeleteNoteDialog,
} from "./components";
import { useQuery } from "@tanstack/react-query";
import { getNotes } from "./services";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { useCaseParams } from "@/modules/cases/hooks";
import { marked } from "marked";
import descriptionEditorStyles from "@/styles/description-editor.module.css";
import { cn } from "@/utilities";

export const Notes = () => {
  const [isCreateNoteSheetOpen, setIsCreateNoteSheetOpen] = useState(false);
  const [isUpdateNoteSheetOpen, setIsUpdateNoteSheetOpen] = useState(false);
  const [isDeleteNoteDialogOpen, setIsDeleteNoteDialogOpen] = useState(false);
  const [noteId, setNoteId] = useState<string | null>(null);
  const { workspaceId, caseId } = useCaseParams();

  const { data, isPending, isError } = useQuery({
    queryKey: ["notes", workspaceId, caseId],
    queryFn: () => getNotes(workspaceId!, caseId!),
    enabled: !!caseId,
  });

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
        <div>
          <h2 className="text-base font-normal text-primary">Mis notas</h2>
        </div>
        <Button
          size="sm"
          onClick={() => setIsCreateNoteSheetOpen(true)}
          className="w-full md:w-auto"
        >
          <FilePlus2 />
          Agregar nota
        </Button>
      </div>

      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
        EmptyComponent={<EmptyState />}
      >
        {(notes) => (
          <div className="h-[calc(100vh-73px)] py-0">
            <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:h-full">
              <div className="h-full grid grid-rows-1">
                <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-5 gap-2">
                  {notes.map((note) => (
                    <div key={note.id} className="mb-2 break-inside-avoid">
                      <div
                        onClick={() => {
                          setNoteId(note.id);
                          setIsUpdateNoteSheetOpen(true);
                        }}
                        className="group flex items-start flex-col justify-between bg-accent border border-border w-full rounded-md p-3 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setNoteId(note.id);
                            setIsUpdateNoteSheetOpen(true);
                          }
                        }}
                      >
                        <div className="w-full flex-1">
                          {note.title && (
                            <h3 className="font-medium text-left text-sm mb-2 pr-8 line-clamp-1 text-pretty break-words">
                              {note.title}
                            </h3>
                          )}

                          <div
                            className={cn(
                              "text-sm text-foreground mb-3 text-left flex-1 text-wrap break-words",
                              descriptionEditorStyles.editorContent,
                            )}
                            dangerouslySetInnerHTML={{
                              __html: marked.parse(
                                note.content ?? "",
                              ) as string,
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground w-full gap-2">
                          <span className="text-left text-xs">
                            {formatDate(
                              note.created_at,
                              "dd 'de' MMMM 'del' yyyy",
                              {
                                locale: es,
                              },
                            )}
                          </span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                className="size-7"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <EllipsisVertical className="size-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="bottom">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNoteId(note.id);
                                  setIsUpdateNoteSheetOpen(true);
                                }}
                              >
                                <Edit3 className="size-3" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNoteId(note.id);
                                  setIsDeleteNoteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="size-3" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </div>
        )}
      </AsyncBoundary>
      <UpdateNoteSheet
        id={noteId!}
        isSheetOpen={isUpdateNoteSheetOpen}
        setIsSheetOpen={setIsUpdateNoteSheetOpen}
      />
      <DeleteNoteDialog
        id={noteId!}
        open={isDeleteNoteDialogOpen}
        onOpenChange={setIsDeleteNoteDialogOpen}
      />
      <CreateNoteSheet
        isSheetOpen={isCreateNoteSheetOpen}
        setIsSheetOpen={setIsCreateNoteSheetOpen}
      />
    </>
  );
};
