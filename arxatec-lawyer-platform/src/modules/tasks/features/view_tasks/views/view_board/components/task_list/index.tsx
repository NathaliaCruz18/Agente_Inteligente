import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TaskCard } from "..";
import type { Column } from "@/types";

interface Props {
  column: Column;
}
export const TaskList: React.FC<Props> = ({ column }) => (
  <SortableContext
    items={column.tasks.map((t) => t.id)}
    strategy={verticalListSortingStrategy}
  >
    <div className="flex-1 flex flex-col gap-1 px-2">
      {column.tasks.map((task) => (
        <TaskCard key={task.id} task={task} columnId={column.id} />
      ))}
    </div>
  </SortableContext>
);
