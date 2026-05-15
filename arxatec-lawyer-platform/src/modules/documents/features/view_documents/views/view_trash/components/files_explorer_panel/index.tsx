import { useViewTrashContext } from "../../context";
import { cn } from "@/utilities/class";
import { FolderBreadcrumb, SelectionBar, FileExplorer } from "..";
import { FileType } from "@/types";
import { FileDetailsPanel, FolderDetailsPanel } from "../../../../components";
import { InfoAlert } from "../info_alert";
import { useMediaQuery } from "@/hooks";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "arxatec-ui";
import { useDocumentsPanelContext } from "../../../../context";
import { AnimatePresence, motion } from "motion/react";

const detailsTransition = {
  duration: 0.22,
  ease: [0.32, 0.72, 0, 1] as const,
};

export const FilesExplorerPanel = () => {
  const { viewInfo, setViewInfo } = useViewTrashContext();
  const isMobile = useMediaQuery("(max-width: 700px)");
  const { togglePanel, panelOpen } = useDocumentsPanelContext();

  return (
    <div className={cn("flex w-full min-w-0", !isMobile && "min-h-0")}>
      <div
        className={cn(
          "min-w-0 flex-1",
          viewInfo.active && !isMobile && "overflow-hidden"
        )}
      >
        <div className="flex flex-col gap-2 px-4 py-4 xl:py-2">
          <Button
            variant="secondary"
            size="icon"
            className="size-7 xl:hidden"
            onClick={togglePanel}
          >
            {!panelOpen ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
          <FolderBreadcrumb />
        </div>
        <div className="px-4">
          <SelectionBar />
          <InfoAlert />
          <FileExplorer />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {viewInfo.active && !isMobile && viewInfo.type === FileType.FOLDER && (
          <motion.aside
            key="folder-details"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={detailsTransition}
            className="shrink-0 overflow-hidden self-stretch"
          >
            <div className="w-[300px] h-full">
              <FolderDetailsPanel open={viewInfo} setOpen={setViewInfo} />
            </div>
          </motion.aside>
        )}
        {viewInfo.active && !isMobile && viewInfo.type === FileType.FILE && (
          <motion.aside
            key="file-details"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={detailsTransition}
            className="shrink-0 overflow-hidden self-stretch"
          >
            <div className="w-[300px] h-full">
              <FileDetailsPanel open={viewInfo} setOpen={setViewInfo} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      {isMobile && viewInfo.active && viewInfo.type === FileType.FOLDER && (
        <FolderDetailsPanel open={viewInfo} setOpen={setViewInfo} />
      )}
      {isMobile && viewInfo.active && viewInfo.type === FileType.FILE && (
        <FileDetailsPanel open={viewInfo} setOpen={setViewInfo} />
      )}
    </div>
  );
};
