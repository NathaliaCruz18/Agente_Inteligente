import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuItem,
  ContextMenuContent,
  ContextMenuSeparator,
  Card,
  CardContent,
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "arxatec-ui";
import type { Contact } from "@/types";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  BookIcon,
  IdCardIcon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react";
import type React from "react";
import { UpdateContactSheet } from "..";
import { useState } from "react";

interface Props {
  contacts: Contact[];
  handleViewDetails: (contact: Contact) => void;
  handleArchiveContact: (contact: Contact) => void;
  handleViewCases: (contact: Contact) => void;
  hideArchiveActions?: boolean;
  handleRestoreContact?: (contact: Contact) => void;
  handleDeleteContact?: (contact: Contact) => void;
}

export const GridContacts: React.FC<Props> = ({
  contacts,
  handleViewDetails,
  handleArchiveContact,
  handleViewCases,
  hideArchiveActions = false,
  handleRestoreContact,
  handleDeleteContact,
}) => {
  const [openSheet, setOpenSheet] = useState(false);
  const [contactId, setContactId] = useState("");
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 h-fit">
      {contacts.map((contact) => (
        <ContextMenu key={contact.id}>
          <ContextMenuTrigger asChild>
            <Card
              key={contact.id}
              onClick={() => handleViewDetails(contact)}
              className="cursor-context-menu p-0!"
            >
              <CardContent className="p-4!">
                <Avatar
                  className="size-20"
                  key={`${contact.id}-${contact.profile_image ?? "no-image"}`}
                >
                  {contact.profile_image && (
                    <AvatarImage src={contact.profile_image} />
                  )}
                  <AvatarFallback className="uppercase text-primary">
                    {(contact.full_name?.trim() || "?").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-sm font-medium mt-2">
                  {contact.full_name?.trim() || "Sin nombre"}
                </h2>
                <div className="flex flex-col gap-1 mt-1">
                  <span className="flex items-center gap-2">
                    <MailIcon className="size-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {contact.email || "No especificado"}
                    </p>
                  </span>
                  <span className="flex items-center gap-2">
                    <PhoneIcon className="size-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {contact.phone || "No especificado"}
                    </p>
                  </span>
                  <span className="flex items-center gap-2">
                    <IdCardIcon className="size-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {contact.dni || "No especificado"}
                    </p>
                  </span>
                </div>
              </CardContent>
            </Card>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={() => handleViewCases(contact)}>
              <BookIcon className="size-4" />
              <span>Ver casos asociados</span>
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => {
                setContactId(contact.id);
                setOpenSheet(true);
              }}
            >
              <PencilIcon className="size-4" />
              <span>Editar contacto</span>
            </ContextMenuItem>
            {!hideArchiveActions ? (
              <>
                <ContextMenuSeparator />
                <ContextMenuItem onClick={() => handleArchiveContact(contact)}>
                  <ArchiveIcon className="size-4" />
                  <span>Archivar contacto</span>
                </ContextMenuItem>
              </>
            ) : null}
            {hideArchiveActions &&
            handleRestoreContact &&
            handleDeleteContact ? (
              <>
                <ContextMenuItem onClick={() => handleRestoreContact(contact)}>
                  <ArchiveRestoreIcon className="size-4" />
                  <span>Desarchivar</span>
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  variant="destructive"
                  onClick={() => handleDeleteContact(contact)}
                >
                  <Trash2Icon className="size-4" />
                  <span>Eliminar</span>
                </ContextMenuItem>
              </>
            ) : null}
          </ContextMenuContent>
        </ContextMenu>
      ))}
      <UpdateContactSheet
        open={openSheet}
        onClose={() => setOpenSheet(false)}
        id={contactId}
      />
    </div>
  );
};
