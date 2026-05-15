import { TaskChat } from "../../../task_chat";

interface CreateTaskChatPanelProps {
  taskId: string;
}

export function CreateTaskChatPanel({ taskId }: CreateTaskChatPanelProps) {
  if (!taskId) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-center text-sm text-muted-foreground">
        Cuando el borrador esté listo podrás ver la actividad aquí.
      </div>
    );
  }
  return <TaskChat taskId={taskId} />;
}
