import React from "react";
import {
  AsyncBoundary,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";
import { NotificationCard } from "../notification_card";
import { FileTransferCard } from "../file_transfer_card";
import { EmptyState, ErrorState, LoadingState } from "./components";
import { useNotificationsSheet } from "./hooks";
import type { NotificationsSheetProps } from "./types";

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  open,
  setOpen,
}) => {
  const { isPending, isError, persistedNotificationsByFileId, feedItems } =
    useNotificationsSheet(open);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full max-w-[480px] flex-col p-0! gap-0!">
        <SheetHeader className="border-b border-border">
          <SheetTitle>Notificaciones</SheetTitle>
          <SheetDescription className="sr-only">
            Aquí podrás ver tus notificaciones.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1 *:data-[slot=scroll-area-viewport]:overscroll-contain">
          <div className="flex flex-col">
            <AsyncBoundary
              isLoading={isPending}
              isError={isError}
              data={feedItems}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
              EmptyComponent={<EmptyState />}
            >
              {(items) =>
                items.map((item) => (
                  <div
                    key={
                      item.kind === "file_transfer"
                        ? `file-transfer-${item.localId}`
                        : item.notification.id
                    }
                    className="border-b border-border/60 last:border-b-0"
                  >
                    <div>
                      {item.kind === "file_transfer" ? (
                        <FileTransferCard
                          localId={item.localId}
                          persistedNotificationsByFileId={
                            persistedNotificationsByFileId
                          }
                        />
                      ) : (
                        <NotificationCard notification={item.notification} />
                      )}
                    </div>
                  </div>
                ))
              }
            </AsyncBoundary>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
