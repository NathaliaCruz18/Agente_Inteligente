import {
  AsyncBoundary,
  Button,
  Card,
  CardContent,
  Skeleton,
  StatusMessage,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Badge,
  ScrollArea,
} from "arxatec-ui";
import type { Column, TaskResume } from "@/types";
import { RouteHelpers } from "@/routes/routes";
import {
  Kanban,
  ListMinus,
  ListPlus,
  ListX,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreateTaskSheet } from "@/modules/tasks/features/view_tasks/components";
import { UpdateTaskSheet } from "@/modules/tasks/features/view_tasks/components/update_task_sheet";
import { getTasksByCase } from "./services";
import { useCaseParams } from "@/modules/cases/hooks";

const ErrorState = () => (
  <StatusMessage
    icon={ListX}
    title="Sucedio un error"
    description="No se pudieron cargar las tareas, intentalo de nuevo si el problema persiste contacta a soporte."
  />
);

const EmptyState = () => (
  <StatusMessage
    color="white"
    icon={ListMinus}
    title="No hay tareas"
    description="No hay tareas para mostrar, puede crear una tarea con el botón crear tarea."
  />
);

const LoadingState = () => <Skeleton className="h-48 w-full" />;

export const Tasks = () => {
  const { caseId, workspaceId } = useCaseParams();
  const [openCreateTask, setCreateOpenTask] = useState(false);
  const [openUpdateTask, setOpenUpdateTask] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  const { data, isPending, isError } = useQuery({
    queryKey: ["case-tasks", workspaceId, caseId],
    queryFn: () => getTasksByCase(workspaceId!, caseId!),
    enabled: !!workspaceId && !!caseId,
  });

  return (
    <Card className="h-[calc(100vh-73px)] py-0">
      <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:h-full">
        <CardContent className="py-4 h-full grid grid-rows-[auto_1fr]">
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
            <div>
              <h2 className="text-lg font-normal text-primary">Mis tareas</h2>
            </div>
            <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
              <Link
                to={RouteHelpers.viewTasks(workspaceId!)}
                className="w-full md:w-auto block"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full md:w-auto"
                >
                  <Kanban />
                  Ver todas mis tareas
                </Button>
              </Link>
              <Button
                size="sm"
                onClick={() => setCreateOpenTask(true)}
                className="w-full md:w-auto"
              >
                <ListPlus />
                Crear tarea
              </Button>
            </div>
          </div>
          <div className="flex flex-col min-h-0 flex-1">
            <AsyncBoundary
              isLoading={isPending}
              isError={isError}
              data={data}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
              EmptyComponent={<EmptyState />}
            >
              {(columns: Column[]) => (
                <div className="flex flex-col gap-2">
                  {columns?.map((column: Column) => (
                    <Collapsible
                      key={column.id}
                      defaultOpen
                      className="group/collapsible"
                    >
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          className="w-full items-center justify-between bg-accent/50"
                        >
                          <div className="flex items-center gap-2">
                            <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            <span className="text-base font-normal text-primary flex items-center gap-2">
                              {column.title}
                            </span>
                          </div>
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] uppercase font-normal tracking-wider opacity-70"
                          >
                            {column.tasks?.length || 0}
                          </Badge>
                        </Button>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="flex flex-col pb-4 divide-y mt-1">
                          {!column.tasks || column.tasks.length === 0 ? (
                            <div className="text-sm text-muted-foreground py-2 pl-1">
                              No hay tareas en esta sección
                            </div>
                          ) : (
                            column.tasks.map((task: TaskResume) => (
                              <div
                                key={task.id}
                                onClick={() => {
                                  setTaskId(task.id);
                                  setOpenUpdateTask(true);
                                }}
                                className="group/task flex items-center justify-between px-2 py-3 hover:bg-accent transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-3 overflow-hidden">
                                  <div className="flex flex-col gap-1 overflow-hidden">
                                    <span className="text-sm leading-none group-hover/task:text-primary transition-colors truncate">
                                      {task.title}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0 ml-4">
                                  {task.due_date && (
                                    <div className="flex items-center gap-1 text-destructive">
                                      <Calendar className="h-3 w-3" />
                                      <span>Hoy</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </div>
              )}
            </AsyncBoundary>
          </div>
        </CardContent>
      </ScrollArea>
      <CreateTaskSheet open={openCreateTask} setOpen={setCreateOpenTask} />
      <UpdateTaskSheet
        open={openUpdateTask}
        setOpen={setOpenUpdateTask}
        taskId={taskId!}
      />
    </Card>
  );
};
