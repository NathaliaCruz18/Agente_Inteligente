import type { ContactCustomFieldItem } from "@/types";
import { useUpdateCustomField } from "../../hooks";
import { useClientsParams } from "@/modules/contacts/hooks";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  customFieldValueOnlySchema,
  type CustomFieldValueOnlyValues,
} from "../../schemas";
import { CustomFieldValueField } from "../custom_field_value_field";
import { useCallback, useEffect, useRef } from "react";

function defaultValueFromRow(row: ContactCustomFieldItem): string {
  if (row.type === "checkbox") {
    return row.value === "true" ? "true" : "false";
  }
  return row.value ?? "";
}

interface Props {
  row: ContactCustomFieldItem;
  contactId: string | undefined;
  onDone: () => void;
}

export function CustomFieldInlineValueEditor({
  row,
  contactId,
  onDone,
}: Props) {
  const { workspaceId } = useClientsParams();
  const initialSerialized = useRef(defaultValueFromRow(row));

  const updateMutation = useUpdateCustomField({
    workspaceId,
    contactId,
    closeSheetOnSuccess: false,
    onUpdated: onDone,
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<CustomFieldValueOnlyValues>({
    resolver: zodResolver(customFieldValueOnlySchema),
    defaultValues: { value: defaultValueFromRow(row) },
  });

  const onSave = useCallback(
    (values: CustomFieldValueOnlyValues) => {
      if (!workspaceId || !contactId) return;
      const desc = row.description?.trim();
      updateMutation.mutate({
        fieldId: row.id,
        payload: {
          type: row.type,
          title: row.title,
          description: desc === undefined || desc === "" ? undefined : desc,
          value: values.value,
        },
      });
    },
    [workspaceId, contactId, row, updateMutation]
  );

  const tryCommit = useCallback(() => {
    if (updateMutation.isPending) return;
    const current = getValues("value");
    if (current === initialSerialized.current) {
      onDone();
      return;
    }
    void handleSubmit(onSave)();
  }, [getValues, handleSubmit, onSave, updateMutation.isPending, onDone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  return (
    <div className="py-0.5 min-w-0" onClick={(e) => e.stopPropagation()}>
      <CustomFieldValueField
        control={control}
        register={register}
        errors={errors}
        fieldType={row.type}
        sheetOpen={true}
        setValue={setValue}
        resetValueWhenTypeChanges={false}
        onCommit={tryCommit}
      />
    </div>
  );
}
