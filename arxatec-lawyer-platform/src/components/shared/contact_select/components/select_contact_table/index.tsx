import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  AsyncBoundary,
  PaginationController,
  RadioGroup,
  RadioGroupItem,
} from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { getContacts } from "../../services";
import type { Contact } from "@/types/contacts";
import { useState } from "react";
import { useDebounce } from "@/hooks";
import { Hash, MailIcon, PhoneIcon, IdCardIcon, UserIcon } from "lucide-react";
import { cn } from "@/utilities";
import { LoadingState, ErrorState, Filters, EmptyState } from "..";
import { useWorkspace } from "@/hooks";

interface Props {
  setOpenSheet: (open: boolean) => void;
  onSelectContact: (
    contactId: string | null,
    contactData: Contact | null
  ) => void;
  defaultValue?: string | null;
}
export const SelectContactTable: React.FC<Props> = ({
  setOpenSheet,
  onSelectContact,
  defaultValue,
}) => {
  const { workspaceId } = useWorkspace();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [page, setPage] = useState(1);
  const [contactSelected, setContactSelected] = useState<string | null>(
    defaultValue ?? null
  );

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["contacts", workspaceId, page, debouncedSearch],
    queryFn: () => getContacts(workspaceId!, page, debouncedSearch),
  });

  const handleSelect = (contact: Contact) => {
    if (contactSelected === contact.id) {
      // If the contact is already selected, deselect it
      setContactSelected(null);
      onSelectContact(null, null);
    } else {
      // If not selected, select the contact
      setContactSelected(contact.id);
      onSelectContact(contact.id, contact);
      setOpenSheet(false);
    }
  };

  return (
    <div className="h-full grid grid-rows-[auto_1fr] grid-cols-1 p-4 min-h-[calc(100vh-4rem)] w-full">
      <Filters search={search} setSearch={setSearch} />
      <AsyncBoundary
        isLoading={isPending}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState error={error?.message} />}
        EmptyComponent={<EmptyState />}
        isError={isError}
        data={data?.contacts ?? []}
      >
        {(contacts) => (
          <RadioGroup value={contactSelected} className="flex flex-col gap-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <span className="flex items-center gap-2"></span>
                  </TableHead>
                  <TableHead className="w-[150px]">
                    <span className="flex items-center gap-2">
                      <Hash className="size-4 text-muted-foreground" />
                      ID
                    </span>
                  </TableHead>
                  <TableHead>
                    <span className="flex items-center gap-2">
                      <UserIcon className="size-4 text-muted-foreground" />
                      Nombre
                    </span>
                  </TableHead>
                  <TableHead className="w-[160px]">
                    <span className="flex items-center gap-2">
                      <IdCardIcon className="size-4 text-muted-foreground" />
                      DNI
                    </span>
                  </TableHead>
                  <TableHead className="w-[220px]">
                    <span className="flex items-center gap-2">
                      <MailIcon className="size-4 text-muted-foreground" />
                      Email
                    </span>
                  </TableHead>
                  <TableHead className="w-[160px]">
                    <span className="flex items-center gap-2">
                      <PhoneIcon className="size-4 text-muted-foreground" />
                      Teléfono
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts?.map((contact: Contact) => {
                  return (
                    <TableRow
                      key={contact.id}
                      className={cn(
                        "cursor-pointer",
                        contactSelected === contact.id &&
                          "bg-selector-background text-selector-foreground hover:bg-selector-background"
                      )}
                      onClick={() => handleSelect(contact)}
                    >
                      <TableCell className="w-[50px] ">
                        <div className="w-full h-full flex items-center justify-center ">
                          <RadioGroupItem
                            value={contact.id}
                            id={`option-${contact.id}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[150px] uppercase",
                          contactSelected === contact.id &&
                            "text-selector-foreground"
                        )}
                      >
                        #{contact.id.slice(0, 8)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          contactSelected === contact.id &&
                            "text-selector-foreground"
                        )}
                      >
                        {contact.full_name}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[160px]",
                          contactSelected === contact.id &&
                            "text-selector-foreground"
                        )}
                      >
                        {contact.dni || "No especificado"}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[220px] ",
                          contactSelected === contact.id &&
                            "text-selector-foreground"
                        )}
                      >
                        {contact.email || "No especificado"}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[160px] ",
                          contactSelected === contact.id &&
                            "text-selector-foreground"
                        )}
                      >
                        {contact.phone || "No especificado"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div className="mb-4">
              <PaginationController
                setPage={setPage}
                pagination={
                  data?.pagination ?? {
                    page: 1,
                    limit: 18,
                    total: 0,
                    total_pages: 1,
                  }
                }
              />
            </div>
          </RadioGroup>
        )}
      </AsyncBoundary>
    </div>
  );
};
