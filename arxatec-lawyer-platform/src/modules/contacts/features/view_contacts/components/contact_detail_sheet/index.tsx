import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Button,
  ScrollArea,
  AsyncBoundary,
  SheetDescription,
  Separator,
} from "arxatec-ui";
import { ArchiveIcon, Book, Loader2, PencilIcon } from "lucide-react";
import { getContact } from "../../services";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { useArchiveContact } from "../../hooks";
import type { Contact } from "@/types";
import { CasesByContactSheet } from "../cases_by_contact_sheet";
import { useState } from "react";
import { useClientsParams } from "@/modules/contacts/hooks";
import { LoadingState } from "./components/loading_state";
import { ErrorState } from "./components/error_state";

interface Props {
  id: string;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  onOpenUpdate?: () => void;
}

export const ContactDetailSheet = ({
  id,
  isDrawerOpen,
  setIsDrawerOpen,
  onOpenUpdate,
}: Props) => {
  const [openCases, setOpenCases] = useState(false);
  const { workspaceId } = useClientsParams();
  const {
    data: contact,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["contact", workspaceId, id],
    queryFn: () => getContact(workspaceId!, id),
    enabled: !!id,
  });

  const { handleArchiveContact } = useArchiveContact();

  const onHandleArchiveContact = (contact: Contact) => {
    handleArchiveContact(contact);
    setIsDrawerOpen(false);
  };

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
      <SheetContent
        side="right"
        className="gap-0! space-y-0! pb-0! mb-0! w-full"
      >
        <SheetHeader>
          <SheetTitle>Detalles del contacto</SheetTitle>
          <SheetDescription className="sr-only">
            Aquí podrás ver los detalles del contacto seleccionado.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-3.5rem)]">
          <div className=" pt-4 pb-4">
            <AsyncBoundary<Contact>
              isLoading={isPending}
              isError={isError}
              data={contact}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState error={error?.message} />}
            >
              {(contact) => (
                <div>
                  <div className="px-4">
                    <Avatar
                      className="size-20"
                      key={`${contact.id}-${
                        contact.profile_image ?? "no-image"
                      }`}
                    >
                      <AvatarFallback className="uppercase text-primary text-lg">
                        {(contact.full_name?.trim() || "?").slice(0, 2)}
                      </AvatarFallback>
                      {contact.profile_image && (
                        <AvatarImage
                          className="w-full"
                          src={contact.profile_image}
                        />
                      )}
                    </Avatar>

                    <div className="w-full mt-2">
                      <p className="font-medium text-base">
                        {contact.full_name?.trim() || "Sin nombre"}
                      </p>
                      {contact.email && (
                        <p className="text-sm text-muted-foreground">
                          {contact.email}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 w-full items-center justify-center my-2">
                      <Button
                        className="flex-1"
                        variant="secondary"
                        onClick={() => onOpenUpdate?.()}
                        size="sm"
                      >
                        <PencilIcon className="w-4 h-4" />
                        <span>Editar</span>
                      </Button>

                      <Button
                        className="flex-1"
                        variant="secondary"
                        onClick={() => onHandleArchiveContact(contact)}
                        disabled={isPending}
                        size="sm"
                      >
                        {isPending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <ArchiveIcon className="w-4 h-4" />
                        )}
                        <span>{isPending ? "Archivando..." : "Archivar"}</span>
                      </Button>
                    </div>
                    <Button
                      className="w-full flex "
                      variant="secondary"
                      onClick={() => setOpenCases(true)}
                      size="sm"
                    >
                      <Book />
                      Ver casos asociados
                    </Button>
                  </div>
                  <Separator className="my-4" />
                  <div>
                    <div className="flex flex-col gap-2 px-4">
                      <div className="flex flex-col gap-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Documento de identidad
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {contact.dni || "No especificado"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Correo electrónico
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {contact.email || "No especificado"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Número de contacto
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {contact.phone || "No especificado"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Archivado
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {contact.archived ? "Si" : "No"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Fecha de creación
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {formatDate(
                              contact.created_at,
                              "dd 'de' MMMM 'del' yyyy",
                              {
                                locale: es,
                              }
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </AsyncBoundary>
          </div>
        </ScrollArea>
        <CasesByContactSheet
          id={id}
          open={openCases}
          onClose={() => setOpenCases(false)}
        />
      </SheetContent>
    </Sheet>
  );
};
