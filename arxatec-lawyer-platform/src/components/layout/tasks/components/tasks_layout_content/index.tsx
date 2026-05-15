import { useEnsureSidePanelOpenOnDesktop, useWindowSize } from "@/hooks";
import { useEffect, useRef } from "react";
import { useTaskLayoutContext } from "../../context";
import {
  AsyncBoundary,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { TasksPanelContent } from "..";
import { cn } from "@/utilities";
import { Outlet } from "react-router-dom";
import { FolderX, LayoutList } from "lucide-react";

const LoadingState = () => (
  <div className="p-4 gap-2 flex justify-start items-start w-full h-screen">
    <Skeleton className="w-full h-full" />
  </div>
);

const ErrorState = () => (
  <div className="flex p-4 w-full h-screen justify-center items-center">
    <StatusMessage
      title="Error al cargar los espacios"
      description="Error al cargar los espacios, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={FolderX}
      classNameCard="w-full h-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  </div>
);

const EmptyState = () => (
  <div className="flex p-4 w-full h-screen justify-center items-center">
    <StatusMessage
      title="No se encontraron espacios"
      description="Puedes crear uno para empezar a crear tareas gestionar proyectos y más."
      icon={LayoutList}
      color="white"
      classNameCard="w-full h-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  </div>
);

export const TasksLayoutContent = () => {
  const {
    panelOpen,
    setPanelOpen,
    userInteractedRef,
    spacesIsPending,
    spacesIsError,
    spacesData,
  } = useTaskLayoutContext();
  const { width } = useWindowSize();
  useEnsureSidePanelOpenOnDesktop(width, panelOpen, setPanelOpen);
  const prevIsMobileRef = useRef<boolean | null>(null);

  useEffect(() => {
    const isMobile = width < 1280;
    const prevIsMobile = prevIsMobileRef.current;

    if (prevIsMobile === null) {
      setPanelOpen(true);
      prevIsMobileRef.current = isMobile;
      return;
    }

    if (prevIsMobile !== isMobile && !userInteractedRef.current) {
      setPanelOpen(!isMobile);
    }

    prevIsMobileRef.current = isMobile;
  }, [width, setPanelOpen, userInteractedRef]);

  const isMobile = width < 1280;

  return (
    <div className="w-full">
      {isMobile ? (
        <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
          <SheetContent
            side="left"
            className="w-80 max-w-xs p-0 [&>button]:hidden"
          >
            <SheetTitle className="sr-only">Panel de tareas</SheetTitle>
            <SheetDescription className="sr-only">
              Panel lateral para seleccionar la vista de tareas
            </SheetDescription>
            <TasksPanelContent />
          </SheetContent>
        </Sheet>
      ) : (
        <div
          className={cn(
            "w-80 max-w-xs bg-card flex-none border-r border-muted fixed top-0 h-screen transition-all duration-300 z-50",
            panelOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <TasksPanelContent />
        </div>
      )}
      <div
        className={cn(
          panelOpen && width >= 1280 ? "pl-80" : "pl-0",
          "transition-all duration-300"
        )}
      >
        <AsyncBoundary
          isLoading={spacesIsPending}
          isError={spacesIsError}
          data={spacesData?.spaces}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
          EmptyComponent={<EmptyState />}
        >
          {() => <Outlet />}
        </AsyncBoundary>
      </div>
    </div>
  );
};
