import {
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "arxatec-ui";
import {
  CloudAccounts,
  SelectCloudFooter,
  SelectExplorerPanel,
  ViewsPanel,
} from "./components";
import { SelectDocumentsProvider } from "./context";
import { useImportQueue } from "./hooks";
import type { ImportingItem, StartImportParams } from "./hooks";
import type { SelectedDocumentItem } from "./context/types";
import { CustomToastLoad } from "../custom_toast_load";
import type { ImportedFileResult } from "./services";

export type SelectDocumentsImportQueue = {
  importingItems: ImportingItem[];
  startImport: (
    items: (SelectedDocumentItem & { name: string })[],
    params: StartImportParams,
  ) => Promise<void>;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetFolderId: string;
  onImportSuccess?: (imported: ImportedFileResult[]) => void;
  /** Si se pasa, el toast de importación debe mostrarse fuera (p. ej. para no desmontar la cola al cerrar el sheet). */
  importQueue?: SelectDocumentsImportQueue;
}

type InnerProps = Props & {
  queue: SelectDocumentsImportQueue;
  showImportToast: boolean;
};

const SelectDocumentsSheetInner: React.FC<InnerProps> = ({
  open,
  onOpenChange,
  targetFolderId,
  onImportSuccess,
  queue,
  showImportToast,
}) => {
  return (
    <>
      <SelectDocumentsProvider
        dialogOpen={open}
        targetFolderId={targetFolderId}
        onImportSuccess={onImportSuccess}
        onRequestClose={() => onOpenChange(false)}
        importingItems={queue.importingItems}
        startImport={queue.startImport}
      >
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent
            side="right"
            className="flex h-full w-full max-w-[90vw]! min-w-0 flex-col gap-0 overflow-hidden border-border p-0 sm:max-w-[min(920px,100vw)] **:data-[slot=sheet-close]:text-muted-foreground **:data-[slot=sheet-close]:hover:text-foreground"
          >
            <SheetTitle className="sr-only">Seleccionar documentos</SheetTitle>
            <SheetDescription className="sr-only">
              Selecciona los documentos que deseas subir al caso.
            </SheetDescription>

            <div className="flex min-h-0 min-w-0 flex-1 flex-row">
              <aside className="flex w-[min(260px,32%)] shrink-0 flex-col border-border border-r bg-sidebar">
                <div className="flex items-center py-2 text-sm font-medium text-foreground px-2">
                  Mis archivos
                </div>
                <Separator />
                <ViewsPanel />
                <Separator />
                <CloudAccounts />
              </aside>

              <SelectExplorerPanel />
            </div>

            <SelectCloudFooter />
          </SheetContent>
        </Sheet>
      </SelectDocumentsProvider>
      {showImportToast && queue.importingItems.length > 0 && (
        <CustomToastLoad action="import" files={queue.importingItems} />
      )}
    </>
  );
};

const SelectDocumentsSheetWithDefaultQueue: React.FC<Omit<Props, "importQueue">> = (
  props,
) => {
  const queue = useImportQueue();
  return <SelectDocumentsSheetInner {...props} queue={queue} showImportToast />;
};

export const SelectDocumentsSheet: React.FC<Props> = (props) => {
  const { importQueue, ...rest } = props;
  if (importQueue) {
    return (
      <SelectDocumentsSheetInner
        {...rest}
        queue={importQueue}
        showImportToast={false}
      />
    );
  }
  return <SelectDocumentsSheetWithDefaultQueue {...rest} />;
};
