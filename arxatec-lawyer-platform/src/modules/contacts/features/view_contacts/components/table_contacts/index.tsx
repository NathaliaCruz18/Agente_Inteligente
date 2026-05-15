import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuItem,
  ContextMenuContent,
  ContextMenuSeparator,
  DropdownMenu,
  DropdownMenuTrigger,
  Button,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "arxatec-ui";
import type { Contact } from "@/types";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  BookIcon,
  Ellipsis,
  IdCard,
  MailIcon,
  Menu,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import { UpdateContactSheet } from "../update_contact_sheet";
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

export const TableContacts: React.FC<Props> = ({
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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-full">
            <span className="flex items-center gap-2">
              <UserIcon className="size-4 text-muted-foreground" />
              Nombre completo
            </span>
          </TableHead>
          <TableHead className="w-[250px] min-w-[250px]">
            <span className="flex items-center gap-2">
              <MailIcon className="size-4 text-muted-foreground" />
              Correo electrónico
            </span>
          </TableHead>
          <TableHead className="w-[200px] min-w-[200px]">
            <span className="flex items-center gap-2">
              <PhoneIcon className="size-4 text-muted-foreground" />
              Número de contacto
            </span>
          </TableHead>
          <TableHead className="w-[150px] min-w-[150px]">
            <span className="flex items-center gap-2">
              <IdCard className="size-4 text-muted-foreground" />
              DNI
            </span>
          </TableHead>
          <TableHead className="flex items-center justify-center w-[50px]">
            <Menu className="size-4 text-muted-foreground" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {contacts.map((contact) => (
          <ContextMenu key={contact.id}>
            <ContextMenuTrigger asChild>
              <TableRow
                onClick={() => handleViewDetails(contact)}
                className="cursor-context-menu"
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar
                      className="size-7"
                      key={`${contact.id}-${
                        contact.profile_image ?? "no-image"
                      }`}
                    >
                      {contact.profile_image && (
                        <AvatarImage src={contact.profile_image} />
                      )}
                      <AvatarFallback className="uppercase text-primary">
                        {(contact.full_name?.trim() || "?").slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    {contact.full_name?.trim() || "Sin nombre"}
                  </div>
                </TableCell>
                <TableCell className="!w-[250px] min-w-[250px]">
                  <p className="text-sm text-muted-foreground">
                    {contact.email || "No especificado"}
                  </p>
                </TableCell>
                <TableCell className="w-[200px] min-w-[200px]">
                  <p className="text-sm text-muted-foreground">
                    {contact.phone || "No especificado"}
                  </p>
                </TableCell>
                <TableCell className="w-[150px] min-w-[150px]">
                  <p className="text-sm text-muted-foreground">
                    {contact.dni || "No especificado"}
                  </p>
                </TableCell>
                <TableCell className="flex items-center justify-center w-[50px]">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      asChild
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <Button
                        variant="secondary"
                        size="icon"
                        className="flex mx-auto size-7"
                      >
                        <Ellipsis className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleViewCases(contact);
                        }}
                      >
                        <BookIcon className="size-4" />
                        <span>Ver casos asociados</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setContactId(contact.id);
                          setOpenSheet(true);
                        }}
                      >
                        <PencilIcon className="w-4 h-4" />
                        <span>Editar contacto</span>
                      </DropdownMenuItem>
                      {!hideArchiveActions ? (
                        <DropdownMenuItem
                          onClick={() => handleArchiveContact(contact)}
                        >
                          <ArchiveIcon className="w-4 h-4" />
                          <span>Archivar contacto</span>
                        </DropdownMenuItem>
                      ) : null}
                      {hideArchiveActions &&
                      handleRestoreContact &&
                      handleDeleteContact ? (
                        <>
                          <DropdownMenuItem
                            onClick={() => handleRestoreContact(contact)}
                          >
                            <ArchiveRestoreIcon className="w-4 h-4" />
                            <span>Desarchivar</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => handleDeleteContact(contact)}
                          >
                            <Trash2Icon className="w-4 h-4" />
                            <span>Eliminar</span>
                          </DropdownMenuItem>
                        </>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleViewCases(contact);
                }}
              >
                <BookIcon className="size-4" />
                <span>Ver casos asociados</span>
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => {
                  setContactId(contact.id);
                  setOpenSheet(true);
                }}
              >
                <PencilIcon className="w-4 h-4" />
                <span>Editar contacto</span>
              </ContextMenuItem>
              {!hideArchiveActions ? (
                <>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    onClick={() => handleArchiveContact(contact)}
                  >
                    <ArchiveIcon className="w-4 h-4" />
                    <span>Archivar contacto</span>
                  </ContextMenuItem>
                </>
              ) : null}
              {hideArchiveActions &&
              handleRestoreContact &&
              handleDeleteContact ? (
                <>
                  <ContextMenuItem
                    onClick={() => handleRestoreContact(contact)}
                  >
                    <ArchiveRestoreIcon className="w-4 h-4" />
                    <span>Desarchivar</span>
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    variant="destructive"
                    onClick={() => handleDeleteContact(contact)}
                  >
                    <Trash2Icon className="w-4 h-4" />
                    <span>Eliminar</span>
                  </ContextMenuItem>
                </>
              ) : null}
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </TableBody>
      <UpdateContactSheet
        open={openSheet}
        onClose={() => setOpenSheet(false)}
        id={contactId}
      />
    </Table>
  );
};
