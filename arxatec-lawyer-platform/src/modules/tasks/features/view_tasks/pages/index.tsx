import { useEffect, useState } from "react";
import { Button } from "arxatec-ui";
import { CreateTaskSheet } from "../components";
import { ViewBoard } from "../views";
import { useSidebarOverflowFix } from "../hooks";
import { useTitle } from "@/hooks";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useTaskLayoutContext } from "@/components/layout/tasks/context";

export default function ViewTasksPage() {
  const { changeTitle } = useTitle();
  const [openCreateTask, setOpenCreateTask] = useState(false);
  const { panelOpen, togglePanel } = useTaskLayoutContext();

  useSidebarOverflowFix();

  useEffect(() => {
    changeTitle("Mis tareas - Arxatec");
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 pt-4 xl:hidden">
        <Button className="size-7" variant="secondary" onClick={togglePanel}>
          {panelOpen ? (
            <PanelLeftClose className="size-4" />
          ) : (
            <PanelLeftOpen className="size-4" />
          )}
        </Button>
      </div>
      <div>
        {/* 
        <Tabs
          value={activeTab}
          onValueChange={(v) =>
            setActiveTab(v as "info" | "board" | "table" | "timeline")
          }
          className="mt-2"
        >
          <TabsList>
            <TabsTrigger value="info">
              <Info className="size-4" />
              Información
            </TabsTrigger>
            <TabsTrigger value="board">
              <Trello className="size-4" />
              Tablero
            </TabsTrigger>
            <TabsTrigger value="table">
              <Table className="size-4" />
              Tabla
            </TabsTrigger>
            <TabsTrigger value="timeline">
              <ChartBarBig className="size-4" />
              Cronología
            </TabsTrigger>
          </TabsList>
        </Tabs> 
        */}
      </div>
      {/*
      {activeTab === "board" && <ViewBoard />}
      {activeTab === "table" && <ViewTable />}
      {activeTab === "timeline" && <ViewTimeline />}
      */}
      <ViewBoard />
      <CreateTaskSheet open={openCreateTask} setOpen={setOpenCreateTask} />
    </div>
  );
}
