import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCaseParams } from "@/modules/cases/hooks";
import { AsyncBoundary, Badge } from "arxatec-ui";
import { Calendar, Loader2 } from "lucide-react";
import { getTimelineList } from "./services";
import { LoadingState, ErrorState, EmptyState } from "./components";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components";
import type { CaseTimelineListResult } from "./types";

type TimelineItem = CaseTimelineListResult["timeline"][number];

export const DirectoryTimeline = () => {
  const { workspaceId, caseId } = useCaseParams();
  const [page, setPage] = useState(1);
  const [accumulated, setAccumulated] = useState<TimelineItem[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [openFilePreview, setOpenFilePreview] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPage(1);
    setAccumulated([]);
  }, [workspaceId, caseId]);

  const { data, isPending, isError, isFetching } = useQuery({
    queryKey: ["timeline", workspaceId, caseId, page],
    queryFn: () => getTimelineList(workspaceId!, caseId!, page),
    enabled: !!workspaceId && !!caseId,
  });

  useLayoutEffect(() => {
    if (!data?.timeline) return;
    setAccumulated((prev) => {
      if (page === 1) return data.timeline;
      const ids = new Set(prev.map((e) => e.id));
      return [...prev, ...data.timeline.filter((e) => !ids.has(e.id))];
    });
  }, [data, page]);

  const events = page === 1 ? data?.timeline ?? [] : accumulated;

  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;
  const totalPages = pagination?.total_pages ?? 1;

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !workspaceId || !caseId) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || isFetching) return;
        if (total > 0 && events.length >= total) return;
        if (page >= totalPages) return;
        setPage((p) => p + 1);
      },
      { root: null, rootMargin: "240px", threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [workspaceId, caseId, isFetching, events.length, page, total, totalPages]);

  return (
    <AsyncBoundary
      isLoading={isPending && page === 1}
      isError={isError && events.length === 0}
      data={events}
      LoadingComponent={<LoadingState />}
      ErrorComponent={<ErrorState />}
      EmptyComponent={<EmptyState />}
    >
      {(timelineEvents) => (
        <>
          <div className="relative border-l border-border ml-4 pl-8 space-y-4">
            {timelineEvents.map((event) => (
              <div key={event.id} className="relative">
                <div className="absolute -left-[41px] w-4 h-4 rounded-full border-2 border-primary bg-background flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                </div>

                <div className="flex flex-col bg-card rounded-md p-3 border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {event.date_iso
                        ? new Date(event.date_iso).toLocaleDateString()
                        : "Fecha sin especificar"}
                    </span>
                  </div>

                  <h3 className="text-base font-medium text-foreground">
                    {event.title}
                  </h3>

                  <p className="text-sm text-muted-foreground leading-relaxed max-w-4xl">
                    {event.description}
                  </p>

                  {event.participants.length > 0 && (
                    <div className="flex flex-col mt-2">
                      <span className="text-xs text-muted-foreground/70 font-medium uppercase">
                        Participantes:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {event.participants.map((participant) => (
                          <Badge
                            key={participant}
                            variant="outline"
                            className="bg-muted/30 border-border text-foreground font-normal py-1 px-3 flex items-center gap-2 hover:bg-accent transition-colors cursor-pointer"
                          >
                            {participant}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {event.file_id && (
                    <div className="flex flex-col mt-2">
                      <span className="text-xs text-muted-foreground/70 font-medium uppercase">
                        Archivo:
                      </span>
                      <Badge
                        onClick={() => {
                          setSelectedFileId(event.file_id!);
                          setOpenFilePreview(true);
                        }}
                        variant="outline"
                        className="bg-muted/30 border-border text-foreground font-normal py-1 px-3 flex items-center gap-2 hover:bg-accent transition-colors cursor-pointer"
                      >
                        {event.file_name}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div
            ref={loadMoreRef}
            className="flex min-h-8 items-center justify-center py-4"
            aria-hidden
          >
            {isFetching && page > 1 ? (
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            ) : null}
          </div>

          <FilePreviewSheet
            open={openFilePreview}
            onOpenChange={setOpenFilePreview}
            id={selectedFileId!}
          />
        </>
      )}
    </AsyncBoundary>
  );
};
