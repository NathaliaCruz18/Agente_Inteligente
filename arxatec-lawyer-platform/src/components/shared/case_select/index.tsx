import { Button, Label, InfoTooltip } from "arxatec-ui";
import { useState } from "react";
import { ChevronsUpDown, XCircle } from "lucide-react";
import { SelectCaseTableSheet, CaseItem } from "./components";
import {
  type Control,
  type FieldErrors,
  type FieldValues,
  type Path,
  Controller,
} from "react-hook-form";
import { cn } from "@/utilities";
import { useQuery } from "@tanstack/react-query";
import { getCase } from "./services";
import type { Case } from "@/types";
import { useWorkspace } from "@/hooks";

interface Props<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  errors: FieldErrors<TFieldValues>;
  defaultValue?: string;
  name?: keyof TFieldValues;
  isOptional?: boolean;
  tooltip?: string;
  size?: "default" | "sm";
}

export const CaseSelect = <TFieldValues extends FieldValues>({
  size = "default",
  control,
  errors,
  defaultValue,
  name,
  isOptional = false,
  tooltip,
}: Props<TFieldValues>) => {
  const { workspaceId } = useWorkspace();
  const fieldName = (name ?? "case_id") as Path<TFieldValues>;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  useQuery({
    queryKey: ["case-search-engine", workspaceId, defaultValue],
    queryFn: async () => {
      const caseData = await getCase(workspaceId!, defaultValue as string);
      setSelectedCase(caseData);
      return caseData;
    },
    enabled: !!defaultValue,
  });

  return (
    <div className="grid gap-2 w-full">
      <Label htmlFor="case_id" className="flex items-center gap-2">
        Caso asociado{" "}
        {isOptional && (
          <span className="text-xs text-muted-foreground font-normal">
            (Opcional)
          </span>
        )}
        {tooltip && <InfoTooltip info={tooltip} />}
      </Label>
      <Controller
        name={fieldName}
        control={control}
        render={({ field }) => (
          <>
            <div className="flex flex-col gap-1">
              <Button
                size={size}
                type="button"
                variant="outline"
                aria-expanded={sheetOpen}
                onClick={() => setSheetOpen(true)}
                className={cn(
                  "w-full justify-between bg-card ",
                  field.value && "h-auto",
                  errors.case_id && "border-rose-500/10 border"
                )}
              >
                {field.value && selectedCase ? (
                  <CaseItem item={selectedCase} />
                ) : (
                  <p className="text-sm text-muted-foreground py-1.5">
                    Seleccionar caso...
                  </p>
                )}
                <ChevronsUpDown className="opacity-50" />
              </Button>
              {field.value && selectedCase && (
                <Button
                  size={size}
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    field.onChange(undefined);
                    setSelectedCase(null);
                  }}
                >
                  <XCircle />
                  Desasociar caso
                </Button>
              )}
            </div>
            {errors[fieldName] && (
              <p className="text-rose-500 text-sm mt-1">
                {(errors[fieldName]?.message as string) || ""}
              </p>
            )}
            <SelectCaseTableSheet
              open={sheetOpen}
              setOpen={setSheetOpen}
              onSelectCase={(caseId: string | null, caseData: Case | null) => {
                field.onChange(caseId ?? undefined);
                setSelectedCase(caseData);
              }}
            />
          </>
        )}
      />
    </div>
  );
};
