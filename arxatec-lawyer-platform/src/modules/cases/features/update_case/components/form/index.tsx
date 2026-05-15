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
import { Loader2, PencilIcon, RefreshCcwIcon } from "lucide-react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateCaseSchema } from "../../schemas";
import type { UpdateCaseRequest, UpdateCaseFormValues } from "../../types";
import { generateReferenceCode } from "../../../create_case/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { updateCase } from "../../services";
import { toast } from "sonner";
import {
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatusColors,
  CaseStatusLabel,
  CaseUrgencyColors,
  CaseUrgencyLabel,
} from "@/types/cases";
import { CaseStatus, CaseCategory, CaseUrgency } from "@/types/cases";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { cn, mapToOptions } from "@/utilities";
import { getCase } from "../../../view_case/services";
import { useEffect } from "react";
import { useCaseParams } from "@/modules/cases/hooks";
import { useMixpanel } from "@/hooks";

export const Form = () => {
  const navigate = useNavigate();
  const { caseId, workspaceId } = useCaseParams();
  const { track } = useMixpanel();
  const { data: caseData } = useQuery({
    queryKey: ["case", workspaceId, caseId],
    queryFn: () => getCase(workspaceId!, caseId!),
  });
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<UpdateCaseFormValues, unknown, UpdateCaseRequest>({
    resolver: zodResolver(updateCaseSchema) as Resolver<
      UpdateCaseFormValues,
      unknown,
      UpdateCaseRequest
    >,
    defaultValues: {
      title: "",
      reference_code: "",
      urgency: "",
      category: "",
      status: "",
      contact_id: "",
      description: "",
    },
  });

  const { mutate: updateCaseMutation, isPending } = useMutation({
    mutationFn: (data: UpdateCaseRequest) =>
      updateCase(workspaceId!, data, caseId!),
  });

  const onError = (error: Error) => {
    toast.error("Error al actualizar caso", {
      description: error.message,
    });
  };

  const onSubmit = (data: UpdateCaseRequest) => {
    updateCaseMutation(data, {
      onSuccess: () => {
        track("case_status_changed", {
          case_id: caseId,
          status: data.status,
          category: data.category,
          urgency: data.urgency,
        });
        toast.success("Caso actualizado correctamente", {
          description:
            "El caso ha sido actualizado correctamente, te redirigiremos al caso.",
        });
        navigate(RouteHelpers.viewCase(workspaceId!, caseId!));
      },
      onError,
    });
  };

  useEffect(() => {
    if (caseData) {
      const {
        urgency,
        category,
        status,
        title,
        description,
        contact_id,
        reference_code,
      } = caseData;
      const normalizedUrgency =
        CaseUrgency[urgency as keyof typeof CaseUrgency] ?? urgency ?? "";
      const normalizedCategory =
        CaseCategory[category as keyof typeof CaseCategory] ?? category ?? "";
      const normalizedStatus =
        CaseStatus[status as keyof typeof CaseStatus] ?? status ?? "";

      setValue("urgency", normalizedUrgency);
      setValue("category", normalizedCategory);
      setValue("status", normalizedStatus);
      setValue("title", title);
      setValue("description", description);
      setValue("contact_id", contact_id || "");
      setValue("reference_code", reference_code || "");
    }
  }, [caseData, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-normal mt-4">Editar expediente</h1>
        <Button size="sm" disabled={isPending} type="submit">
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <PencilIcon />
          )}
          {isPending ? "Editando..." : "Editar expediente"}
        </Button>
      </div>
      <Card className="mt-4">
        <CardContent>
          <div>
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
                size="sm"
                placeholder="Ej. Denuncia de violencia doméstica"
                register={register}
                errors={errors}
              />
            </div>

            <div className="grid md:grid-cols-2 mt-4 gap-3 items-start">
              <FormSelect
                size="sm"
                label="Urgencia"
                name="urgency"
                control={control}
                options={mapToOptions(CaseUrgencyLabel)}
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
                errors={errors}
              />
              <FormSelect
                size="sm"
                label="Categoría"
                name="category"
                control={control}
                options={mapToOptions(CaseCategoryLabel)}
                children={(option) => {
                  const Icon = CaseCategoryIcon[option.value];
                  return (
                    <div className="flex items-center gap-2">
                      <Icon className="size-4" />
                      <span>{option.label}</span>
                    </div>
                  );
                }}
                errors={errors}
              />
            </div>
            <div className="grid md:grid-cols-2 mt-4 gap-3 items-start">
              <FormSelect
                size="sm"
                label="Estado"
                name="status"
                control={control}
                options={mapToOptions(CaseStatusLabel)}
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
                errors={errors}
              />

              <ContactSelect
                control={control}
                errors={errors}
                name="contact_id"
                defaultValue={caseData?.contact_id || ""}
              />
            </div>

            <div className="grid gap-3 mt-4">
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
                      "dark:bg-input/30 bg-card",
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
        </CardContent>
      </Card>
    </form>
  );
};
