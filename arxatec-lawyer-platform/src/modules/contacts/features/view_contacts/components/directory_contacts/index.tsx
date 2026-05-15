import {
  AsyncBoundary,
  PaginationController,
  Input,
  ButtonGroup,
  Button,
  StatusMessage,
} from "arxatec-ui";
import { getContacts } from "../../services";
import { useQuery } from "@tanstack/react-query";
import {
  ErrorState,
  EmptyState,
  LoadingState,
  GridContacts,
  TableContacts,
  UpdateContactSheet,
  CasesByContactSheet,
} from "..";
import { useEffect, useState } from "react";
import { Archive, Grid, List, Search } from "lucide-react";
import {
  useArchiveContact,
  useRestoreContact,
  useDeleteContact,
} from "../../hooks";
import { useDebounce } from "@/hooks";
import { useClientsParams } from "@/modules/contacts/hooks";
import type { Contact } from "@/types";

export const DirectoryContacts = () => {
  const { workspaceId, tagId, archivedOnly } = useClientsParams();
  const [page, setPage] = useState(1);
  const [openUpdateContact, setOpenUpdateContact] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );
  const { handleArchiveContact } = useArchiveContact();
  const { handleRestoreContact } = useRestoreContact();
  const { handleDeleteContact } = useDeleteContact();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const [openCases, setOpenCases] = useState(false);

  const { data, isPending, isError, error } = useQuery({
    queryKey: [
      "contacts",
      workspaceId,
      page,
      debouncedSearch,
      tagId,
      archivedOnly,
    ],
    queryFn: () =>
      getContacts(workspaceId!, page, debouncedSearch, tagId, archivedOnly),
  });

  useEffect(() => {
    setPage(1);
  }, [tagId, archivedOnly]);

  const handleViewDetails = (contact: Contact) => {
    setSelectedContactId(contact.id);
    setOpenUpdateContact(true);
  };

  const handleViewCases = (contact: Contact) => {
    setSelectedContactId(contact.id);
    setOpenCases(true);
  };

  return (
    <div className="grid h-full min-h-0 w-full flex-1 grid-rows-[auto_1fr]">
      <div className="flex items-end gap-2 mb-2">
        <div className="w-full relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            size="sm"
            placeholder="Buscar..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <ButtonGroup>
          <Button
            size="sm"
            variant={viewMode === "list" ? "default" : "outline"}
            onClick={() => setViewMode("list")}
          >
            <List className="size-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === "grid" ? "default" : "outline"}
            onClick={() => setViewMode("grid")}
          >
            <Grid className="size-4" />
          </Button>
        </ButtonGroup>
      </div>
      <div className="min-h-0">
        <AsyncBoundary
          isLoading={isPending}
          isError={isError}
          ErrorComponent={<ErrorState error={error?.message} />}
          EmptyComponent={
            archivedOnly ? (
              <StatusMessage
                title="No hay contactos archivados"
                description="Los contactos que archives aparecerán aquí."
                color="white"
                icon={Archive}
                classNameCard="w-full h-full flex-col items-center justify-center"
                classNameIconCard="mx-auto"
                classNameDescription="text-center w-full max-w-sm"
                classNameTitle="text-center w-full"
              />
            ) : (
              <EmptyState />
            )
          }
          LoadingComponent={<LoadingState />}
          data={data?.contacts ?? []}
        >
          {(contacts) => (
            <>
              {viewMode === "list" ? (
                <TableContacts
                  contacts={contacts}
                  handleViewDetails={handleViewDetails}
                  handleArchiveContact={handleArchiveContact}
                  handleViewCases={handleViewCases}
                  hideArchiveActions={archivedOnly}
                  handleRestoreContact={handleRestoreContact}
                  handleDeleteContact={handleDeleteContact}
                />
              ) : (
                <GridContacts
                  contacts={contacts}
                  handleViewDetails={handleViewDetails}
                  handleArchiveContact={handleArchiveContact}
                  handleViewCases={handleViewCases}
                  hideArchiveActions={archivedOnly}
                  handleRestoreContact={handleRestoreContact}
                  handleDeleteContact={handleDeleteContact}
                />
              )}

              <div className="mt-4">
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
            </>
          )}
        </AsyncBoundary>
      </div>

      {selectedContactId && (
        <UpdateContactSheet
          id={selectedContactId}
          open={openUpdateContact}
          onClose={() => setOpenUpdateContact(false)}
        />
      )}
      {selectedContactId && (
        <CasesByContactSheet
          id={selectedContactId}
          open={openCases}
          onClose={() => setOpenCases(false)}
        />
      )}
    </div>
  );
};
