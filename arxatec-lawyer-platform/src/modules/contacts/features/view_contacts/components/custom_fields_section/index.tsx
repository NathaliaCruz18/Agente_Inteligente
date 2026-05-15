import {
  AsyncBoundary,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { CustomFieldTableValue } from "./components/custom_field_table_value";
import { CustomFieldInlineValueEditor } from "./components/custom_field_inline_value_editor";
import type { ContactCustomFieldItem } from "@/types";
import { useEffect, useState } from "react";
import { useCustomField } from "./hooks";
import { Pencil, Plus, Settings, Trash2 } from "lucide-react";
import {
  LoadingState,
  ErrorState,
  EmptyState,
  DeleteCustomFieldDialog,
} from "./components";
import {
  CreateCustomFieldFormDialog,
  UpdateCustomFieldFormDialog,
  CustomFieldTypeIcon,
} from "./components";
import { useClientsParams } from "@/modules/contacts/hooks";

interface Props {
  contactId: string | undefined;
}

export const ContactCustomFieldsSection: React.FC<Props> = ({ contactId }) => {
  const { workspaceId } = useClientsParams();
  const [addOpen, setAddOpen] = useState(false);
  const [editField, setEditField] = useState<ContactCustomFieldItem | null>(
    null
  );
  const [fieldToDelete, setFieldToDelete] =
    useState<ContactCustomFieldItem | null>(null);
  const [editingValueFieldId, setEditingValueFieldId] = useState<string | null>(
    null
  );

  const {
    data: fields = [],
    isPending: isLoadingList,
    isError,
  } = useCustomField({ workspaceId, contactId });

  useEffect(() => {
    setEditingValueFieldId(null);
  }, [contactId]);

  return (
    <div className="px-4">
      <>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-medium">Campos personalizados</h2>
          <Button
            type="button"
            variant="ghost"
            className="size-7"
            size="sm"
            onClick={() => {
              setEditField(null);
              setAddOpen(true);
            }}
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <AsyncBoundary<ContactCustomFieldItem[]>
          isLoading={isLoadingList}
          isError={isError}
          data={fields}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
          EmptyComponent={<EmptyState />}
        >
          {(rows) => (
            <Table className="w-full table-fixed">
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="w-[30%] text-sm font-medium text-foreground align-middle">
                      <div className="flex items-center justify-between gap-2 w-full min-w-0">
                        <span className="flex items-center gap-2 min-w-0">
                          <CustomFieldTypeIcon
                            type={row.type}
                            className="size-4 shrink-0 text-muted-foreground"
                          />
                          <span className="truncate">{row.title}</span>
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="flex size-7"
                            >
                              <Settings className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingValueFieldId(null);
                                setEditField(row);
                              }}
                            >
                              <Pencil className="size-4" />
                              Editar campo
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingValueFieldId(null);
                                setFieldToDelete(row);
                              }}
                              variant="destructive"
                            >
                              <Trash2 className="size-4" />
                              Eliminar campo
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                    <TableCell className="w-[70%] align-middle min-w-0">
                      {editingValueFieldId === row.id ? (
                        <CustomFieldInlineValueEditor
                          row={row}
                          contactId={contactId}
                          onDone={() => setEditingValueFieldId(null)}
                        />
                      ) : (
                        <button
                          type="button"
                          className="w-full min-w-0 text-left rounded-md -mx-1 px-1 py-1 hover:bg-muted/60 transition-colors"
                          onClick={() => setEditingValueFieldId(row.id)}
                          aria-label={`Editar valor de ${row.title}`}
                        >
                          <CustomFieldTableValue row={row} />
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </AsyncBoundary>

        <CreateCustomFieldFormDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          contactId={contactId}
        />

        <UpdateCustomFieldFormDialog
          open={editField !== null}
          onOpenChange={(open) => {
            if (!open) setEditField(null);
          }}
          field={editField}
          contactId={contactId!}
        />

        {fieldToDelete ? (
          <DeleteCustomFieldDialog
            open
            onOpenChange={(open) => {
              if (!open) setFieldToDelete(null);
            }}
            contactId={contactId!}
            field={fieldToDelete}
          />
        ) : null}
      </>
    </div>
  );
};
