import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AsyncBoundary, PaginationController } from "arxatec-ui";

import { getLegalDocuments, getLegalDocument } from "../../services";
import {
  ErrorState,
  EmptyState,
  LoadingState,
  TableDocuments,
  LegalFiltersBar,
} from "..";
import type { LegalDocumentItem } from "../../types";

import { useDebounce } from "@/hooks";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { FileUrlPreviewSheet } from "@/modules/documents/features/view_documents/components/file_url_preview_sheet";

import { DetailDocumentSheet } from "../detail_document_sheet";

export const DirectoryLegalDocuments = () => {
  const { workspaceId } = useAssistantParams();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("all");
  const [subarea, setSubarea] = useState("all");
  const [source, setSource] = useState("all");
  const [status, setStatus] = useState("all");

  const debouncedSearch = useDebounce(search, 500);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null
  );

  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [detailDocumentId, setDetailDocumentId] = useState<string | null>(null);

  const { data, isPending, isError, error } = useQuery({
    queryKey: [
      "legal-documents",
      workspaceId,
      page,
      debouncedSearch,
      area,
      subarea,
      source,
      status,
    ],
    queryFn: () =>
      getLegalDocuments({
        workspace_id: workspaceId!,
        page,
        search: debouncedSearch || undefined,
        legal_area: area === "all" ? undefined : area,
        subarea: subarea === "all" ? undefined : subarea,
        source: source === "all" ? undefined : source,
        status: status === "all" ? undefined : status,
      }),
    enabled: Boolean(workspaceId),
  });

  const {
    data: docData,
    isPending: isDocPending,
    isError: isDocError,
  } = useQuery({
    queryKey: ["legal-document", workspaceId, selectedDocumentId],
    queryFn: () => getLegalDocument(workspaceId!, selectedDocumentId!),
    enabled: previewOpen && !!selectedDocumentId && !!workspaceId,
  });

  const previewUrl = docData?.file_url ?? null;

  const handleOpenDocumentPreview = (doc: LegalDocumentItem) => {
    setSelectedDocumentId(doc.document_id);
    setPreviewOpen(true);
  };

  const handleOpenDocumentDetails = (doc: LegalDocumentItem) => {
    setDetailDocumentId(doc.document_id);
    setDetailSheetOpen(true);
  };

  const handleResetFilters = () => {
    setSearch("");
    setArea("all");
    setSubarea("all");
    setSource("all");
    setStatus("all");
    setPage(1);
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="grid h-full min-h-0 w-full flex-1 grid-rows-[auto_minmax(0,1fr)]">
        <LegalFiltersBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          area={area}
          onAreaChange={(val) => {
            setArea(val);
            setSubarea("all");
            setPage(1);
          }}
          subarea={subarea}
          onSubareaChange={(val) => {
            setSubarea(val);
            setPage(1);
          }}
          source={source}
          onSourceChange={(val) => {
            setSource(val);
            setPage(1);
          }}
          status={status}
          onStatusChange={(val) => {
            setStatus(val);
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <AsyncBoundary
            isLoading={isPending}
            isError={isError}
            ErrorComponent={<ErrorState error={error?.message} />}
            EmptyComponent={<EmptyState />}
            LoadingComponent={<LoadingState />}
            data={data?.items ?? []}
          >
            {(documents) => (
              <div className="flex h-full min-h-0 flex-col">
                <div className="custom-scrollbar flex-1 overflow-y-auto pr-2 pb-4">
                  <TableDocuments
                    documents={documents}
                    onOpenDocumentPreview={handleOpenDocumentPreview}
                    onOpenDocumentDetails={handleOpenDocumentDetails}
                  />
                </div>

                <PaginationController
                  setPage={setPage}
                  pagination={
                    data?.pagination ?? {
                      page: 1,
                      limit: 20,
                      total: 0,
                      total_pages: 1,
                    }
                  }
                />
              </div>
            )}
          </AsyncBoundary>
        </div>
      </div>

      <FileUrlPreviewSheet
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setSelectedDocumentId(null);
        }}
        url={previewUrl ?? null}
        fileName={docData?.title}
        isPending={isDocPending}
        isError={isDocError}
      />

      <DetailDocumentSheet
        open={detailSheetOpen}
        onOpenChange={(open) => {
          setDetailSheetOpen(open);
          if (!open) setDetailDocumentId(null);
        }}
        workspaceId={workspaceId}
        documentId={detailDocumentId}
      />
    </div>
  );
};
