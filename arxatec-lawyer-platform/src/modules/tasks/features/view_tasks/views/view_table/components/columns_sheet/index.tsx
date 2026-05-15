import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";
import { useViewTableContext } from "../../context";
import { SortableColumnItem } from "./components";

export const ColumnsSheet = () => {
  const { allColumns, columnsSheetOpen, setColumnsSheetOpen, reorderColumns } =
    useViewTableContext();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderColumns(active.id as string, over.id as string);
  };

  return (
    <Sheet open={columnsSheetOpen} onOpenChange={setColumnsSheetOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Columnas</SheetTitle>
          <SheetDescription>
            Administra las columnas visibles y su orden. Arrastra para
            reordenar.
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 flex flex-col gap-2">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={allColumns.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              {allColumns.map((column) => (
                <SortableColumnItem key={column.id} column={column} />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </SheetContent>
    </Sheet>
  );
};
