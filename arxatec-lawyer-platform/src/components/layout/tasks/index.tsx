import { useTitle } from "@/hooks";
import { TasksLayoutContent } from "./components";
import { TaskLayoutProvider } from "./context";
import { useEffect } from "react";

export default function TasksLayout() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Tareas - Arxatec");
  }, []);
  return (
    <TaskLayoutProvider initialValue={false}>
      <TasksLayoutContent />
    </TaskLayoutProvider>
  );
}
