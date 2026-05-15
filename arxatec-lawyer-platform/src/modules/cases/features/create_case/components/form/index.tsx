import {
  Badge,
  Button,
  Card,
  CardContent,
  Label,
  FormInput,
  FormSelect,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import { ContactSelect } from "@/components/shared";
import { Loader2, PlusIcon, RefreshCcwIcon } from "lucide-react";
import { Controller } from "react-hook-form";
import {
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatusColors,
  CaseStatusLabel,
  CaseUrgencyColors,
  CaseUrgencyLabel,
} from "@/types/cases";
import { cn, mapToOptions } from "@/utilities";
import { useCaseParams } from "@/modules/cases/hooks";
import { CaseFileUploader } from "../case_file_uploader";
import { generateReferenceCode } from "../../utils";
import { useCreateCaseForm } from "../../hooks";

export const Form = () => {
  const { workspaceId } = useCaseParams();
  const {
    register,
    control,
    setValue,
    errors,
    watch,
    handleFormSubmit,
    attachments,
    addDraftFiles,
    removeDraftFile,
    submitBusy,
    attachmentsLocked,
    submitLabel,
  } = useCreateCaseForm(workspaceId);

  const contactId = watch("contact_id");

  return (
    <form
      className="min-w-0 max-w-full overflow-x-hidden"
      onSubmit={handleFormSubmit}
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-normal mt-4">Crear expediente</h1>
        <Button
          size="sm"
          disabled={submitBusy || !workspaceId}
          type="submit"
          title={
            attachmentsLocked ? "Creando expediente y subiendo documentos…" : undefined
          }
        >
          {submitBusy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <PlusIcon />
          )}
          {submitLabel}
        </Button>
      </div>
      <Card className="mt-4 min-w-0 overflow-x-hidden">
        <CardContent className="min-w-0 overflow-x-hidden">
          <fieldset
            disabled={attachmentsLocked}
            className="min-w-0 border-0 m-0 p-0 block w-full"
          >
            <div className="min-w-0">
              <div className="flex min-w-0 items-end gap-2 w-full">
                <div className="min-w-0 flex-1">
                  <FormInput
                    label="Código de referencia"
                    optional
                    name="reference_code"
                    type="text"
                    placeholder="Ej. EXP-2024-001"
                    register={register}
                    errors={errors}
                    size="sm"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit shrink-0"
                  onClick={() =>
                    setValue("reference_code", generateReferenceCode(), {
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                >
                  <RefreshCcwIcon className="size-4" />
                  Generar aleatoriamente
                </Button>
              </div>
              <div className="mt-4">
                <FormInput
                  label="Título"
                  name="title"
                  type="text"
                  placeholder="Ej. Denuncia de violencia doméstica"
                  register={register}
                  errors={errors}
                  size="sm"
                />
              </div>

              <div className="grid md:grid-cols-2 mt-4 gap-3">
              <FormSelect
                size="sm"
                label="Urgencia"
                name="urgency"
                control={control}
                options={mapToOptions(CaseUrgencyLabel)}
                errors={errors}
                children={(option) => {
                  return (
                    <Badge
                      className={cn(
                        CaseUrgencyColors[option.value].background,
                        CaseUrgencyColors[option.value].foreground,
                        "py- w-full flex items-center justify-center"
                      )}
                    >
                      <span>{option.label}</span>
                    </Badge>
                  );
                }}
              />
              <FormSelect
                size="sm"
                label="Categoría"
                name="category"
                control={control}
                options={mapToOptions(CaseCategoryLabel)}
                errors={errors}
                children={(option) => {
                  const Icon = CaseCategoryIcon[option.value];
                  return (
                    <div className="flex items-center gap-2">
                      <Icon className="size-4" />
                      <span>{option.label}</span>
                    </div>
                  );
                }}
              />
            </div>
              <div className="grid md:grid-cols-2 gap-3 mt-3 items-start">
                <FormSelect
                  size="sm"
                  label="Estado"
                  name="status"
                  control={control}
                  options={mapToOptions(CaseStatusLabel)}
                  errors={errors}
                  children={(option) => {
                    return (
                      <Badge
                        className={cn(
                          CaseStatusColors[option.value].background,
                          CaseStatusColors[option.value].foreground,
                          "py-1 w-full flex items-center justify-center"
                        )}
                      >
                        <span>{option.label}</span>
                      </Badge>
                    );
                  }}
                />

                <ContactSelect
                  control={control}
                  errors={errors}
                  name="contact_id"
                  defaultValue={contactId}
                />
              </div>

              <div className="grid min-w-0 gap-3 mt-4">
                <Label className="flex items-center gap-2" htmlFor="description">
                  Descripción
                </Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <DescriptionMarkdownEditor
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      placeholder="Aquí puedes poner la descripción sobre tu caso..."
                      editorClassName="min-h-[150px]"
                      className={cn(
                        "dark:bg-input/30 bg-card min-w-0 max-w-full overflow-x-auto",
                        errors.description && "border-rose-500/10"
                      )}
                    />
                  )}
                />
                {errors.description && (
                  <p className="text-sm text-rose-500 mt-2">
                    {errors.description.message as string}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
        </CardContent>
      </Card>
      <Card className="mt-4 min-w-0 max-w-full overflow-x-hidden">
        <CardContent className="min-w-0 overflow-x-hidden">
          <div className="min-w-0">
            <Label className="mb-2 block">Documentos del caso</Label>
            <CaseFileUploader
              items={attachments}
              onAddFiles={(files) => addDraftFiles(files)}
              onRemove={removeDraftFile}
              locked={attachmentsLocked}
            />
          </div>
        </CardContent>
      </Card>
    </form>
  );
};
