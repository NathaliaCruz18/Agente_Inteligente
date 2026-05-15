import type { Notification } from "@/types";
import { FileTransferCard } from "../../../file_transfer_card";

interface Props {
  activeTransferIds: string[];
  recentActivityCount: number;
  persistedNotificationsByFileId: Map<string, Notification>;
}

export const DocumentsActivitySection = ({
  activeTransferIds,
  recentActivityCount,
  persistedNotificationsByFileId,
}: Props) => {
  return (
    <section className="shrink-0 overflow-hidden rounded-md border border-border">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-primary">
            Estado de documentos
          </p>
          <p className="text-xs text-muted-foreground">
            {recentActivityCount} registro(s) con actividad reciente
          </p>
        </div>
      </div>

      <div className="h-[304px] overflow-y-auto overscroll-contain">
        <div className="divide-y">
          {activeTransferIds.map((localId) => (
            <FileTransferCard
              key={localId}
              localId={localId}
              persistedNotificationsByFileId={persistedNotificationsByFileId}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
