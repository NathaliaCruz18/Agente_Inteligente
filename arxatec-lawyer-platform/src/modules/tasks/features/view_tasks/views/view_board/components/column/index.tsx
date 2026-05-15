import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ScrollArea } from "arxatec-ui";
import type { Column as ColumnType } from "@/types";
import { AddTask, HeaderColumn, TaskList } from "../";
import { useRef, useState } from "react";

interface Props {
  column: ColumnType;
}

export const Column: React.FC<Props> = ({ column }) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "column",
      column,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleAddTask = () => {
    setIsAddingTask(true);
    setTimeout(() => {
      if (viewportRef.current) {
        viewportRef.current.scrollTo({
          top: viewportRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 100);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-card rounded-md overflow-hidden min-w-[280px] h-fit max-w-[280px] flex flex-col ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="h-full flex flex-col">
        <HeaderColumn
          column={column}
          onAddTask={handleAddTask}
          sortableColumnHandle={{ attributes, listeners }}
        />

        <ScrollArea className="w-full " viewportRef={viewportRef}>
          <div className="max-h-[calc(100vh-65px)] h-full ">
            <TaskList column={column} />
            <AddTask
              columnId={column.id}
              isAddingTask={isAddingTask}
              setIsAddingTask={setIsAddingTask}
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
