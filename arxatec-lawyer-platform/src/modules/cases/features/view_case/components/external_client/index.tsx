import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  CardContent,
  ScrollArea,
} from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { getContact } from "./services";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { RouteHelpers } from "@/routes/routes";
import { Link } from "react-router-dom";
import { PencilIcon, Users } from "lucide-react";
import { ErrorState, LoadingState } from "./components";
import { UpdateContactSheet } from "@/modules/contacts/features/view_contacts/components";
import { useState } from "react";
import { useCaseParams } from "@/modules/cases/hooks";
import { getInitials } from "@/utilities";

interface Props {
  id: string;
}

export const ExternalClient: React.FC<Props> = ({ id }) => {
  const { workspaceId } = useCaseParams();
  const [openSheet, setOpenSheet] = useState(false);
  const [contactId, setContactId] = useState("");
  const { data, isPending, isError } = useQuery({
    queryKey: ["contact", workspaceId, id],
    queryFn: () => getContact(workspaceId!, id),
  });

  const handleUpdateContact = (id: string) => {
    setOpenSheet(true);
    setContactId(id);
  };

  return (
    <>
      <div className="mb-2 flex items-center gap-2 justify-between flex-wrap w-full md:w-auto">
        <h2 className="text-base font-normal text-primary">Mi cliente</h2>
        <div className="flex gap-2 items-center flex-wrap w-full md:w-auto">
          <Link
            to={RouteHelpers.viewContacts(workspaceId!)}
            className="w-full md:w-auto block"
          >
            <Button variant="outline" className="w-full md:w-auto" size="sm">
              <Users />
              Ver todos los clientes
            </Button>
          </Link>
          <Button
            onClick={() => handleUpdateContact(id)}
            className="w-full md:w-auto"
            size="sm"
          >
            <PencilIcon />
            Editar cliente
          </Button>
        </div>
      </div>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {(data) => (
          <Card className="h-[calc(100vh-73px)] py-0">
            <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:h-full">
              <CardContent className="h-full p-4 flex flex-col">
                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="flex flex-col max-w-md w-full mx-auto my-auto items-center justify-center">
                    <div>
                      <div className="flex flex-col gap-4 items-center justify-center mb-4">
                        <Avatar className="border size-42">
                          {data.profile_image && (
                            <AvatarImage src={data.profile_image} />
                          )}
                          <AvatarFallback className="uppercase text-primary">
                            {getInitials(data.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-base font-normal text-primary text-center mt-2">
                          {data.full_name}
                        </span>
                      </div>
                      <div className="flex flex-col divide-y">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center py-3">
                          <span className="text-sm text-muted-foreground">
                            Documento de identidad
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {data.dni || "No especificado"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center py-3">
                          <span className="text-sm text-muted-foreground">
                            Correo electrónico
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {data.email || "No especificado"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center py-3">
                          <span className="text-sm text-muted-foreground">
                            Número de contacto
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {data.phone || "No especificado"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center py-3">
                          <span className="text-sm text-muted-foreground">
                            Archivado
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {data.archived ? "Si" : "No"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 justify-between items-center py-3">
                          <span className="text-sm text-muted-foreground">
                            Fecha de creación
                          </span>
                          <span className="text-sm text-left sm:text-right">
                            {formatDate(
                              data.created_at,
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
              </CardContent>
            </ScrollArea>
          </Card>
        )}
      </AsyncBoundary>
      <UpdateContactSheet
        id={contactId}
        open={openSheet}
        onClose={() => setOpenSheet(false)}
      />
    </>
  );
};
