import {
  type Control,
  type FieldErrors,
  type Resolver,
  type UseFormRegister,
  type UseFormSetValue,
  type UseFormWatch,
  useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { RouteHelpers } from "@/routes/routes";
import { useMigratePlanDialog, useMixpanel } from "@/hooks";
import {
  type PlanCapacityReason,
  getPlanCapacityReason,
  isPlanCapacityError,
} from "@/constants";
import type { Case } from "@/types";

import { createCaseSchema } from "../../schemas";
import type {
  CreateCaseFormValues,
  CreateCaseRequest,
  DraftCaseAttachmentRow,
} from "../../types";
import { generateReferenceCode } from "../../utils";
import { useCreateCase } from "../use_create_case";
import { useUploadCase } from "../use_upload_case";

type SubmitPhase = "idle" | "creating" | "uploading";

function handleMutationError(
  openMigratePlan: (reason?: PlanCapacityReason) => void,
  error: Error,
) {
  if (isPlanCapacityError(error)) {
    openMigratePlan(getPlanCapacityReason(error));
    return true;
  }
  return false;
}

export interface UseCreateCaseFormResult {
  register: UseFormRegister<CreateCaseFormValues>;
  control: Control<CreateCaseFormValues, unknown, CreateCaseRequest>;
  setValue: UseFormSetValue<CreateCaseFormValues>;
  errors: FieldErrors<CreateCaseFormValues>;
  watch: UseFormWatch<CreateCaseFormValues>;
  handleFormSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;

  attachments: DraftCaseAttachmentRow[];
  /** Añade archivos a la cola (solo en memoria; se suben tras crear el expediente). */
  addDraftFiles: (files: readonly File[]) => void;
  removeDraftFile: (clientId: string) => void;

  submitBusy: boolean;
  attachmentsLocked: boolean;
  submitPhase: SubmitPhase;
  submitLabel: string;
}

export function useCreateCaseForm(
  workspaceId: string | undefined,
): UseCreateCaseFormResult {
  const navigate = useNavigate();
  const { track } = useMixpanel();
  const openMigratePlan = useMigratePlanDialog((s) => s.open);
  const { createExpediente, getDocumentsFolderId } =
    useCreateCase(workspaceId);
  const { uploadDraftsToFolder } = useUploadCase();

  const [attachments, setAttachments] = useState<DraftCaseAttachmentRow[]>([]);
  const [submitPhase, setSubmitPhase] = useState<SubmitPhase>("idle");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
    watch,
  } = useForm<
    CreateCaseFormValues,
    unknown,
    CreateCaseRequest
  >({
    resolver: zodResolver(createCaseSchema) as Resolver<
      CreateCaseFormValues,
      unknown,
      CreateCaseRequest
    >,
    defaultValues: {
      title: "",
      reference_code: generateReferenceCode(),
      urgency: "",
      category: "",
      status: "",
      contact_id: "",
      description: "",
    },
  });

  const addDraftFiles = useCallback((files: readonly File[]) => {
    setAttachments((prev) => [
      ...prev,
      ...files.map((file) => ({
        clientId: crypto.randomUUID(),
        file,
        status: "queued" as const,
        progress: 0,
      })),
    ]);
  }, []);

  const removeDraftFile = useCallback((clientId: string) => {
    setAttachments((prev) => prev.filter((a) => a.clientId !== clientId));
  }, []);

  const onValidSubmit = useCallback(
    async (payload: CreateCaseRequest) => {
      if (!workspaceId) return;

      setSubmitPhase("creating");
      let createdCase: Case;

      try {
        createdCase = await createExpediente(payload);
      } catch (error) {
        setSubmitPhase("idle");
        if (error instanceof Error && handleMutationError(openMigratePlan, error)) return;
        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo crear el expediente",
        );
        return;
      }

      track("case_created", {
        category: createdCase.category,
        status: createdCase.status,
        urgency: createdCase.urgency,
      });

      const queuedRows = attachments.filter((a) => a.status === "queued");
      const hasDrafts = queuedRows.length > 0;

      let hadUploadFailures = false;
      if (hasDrafts) {
        setSubmitPhase("uploading");
        try {
          const folderId = await getDocumentsFolderId(createdCase.id);
          hadUploadFailures = await uploadDraftsToFolder(
            workspaceId,
            folderId,
            queuedRows,
            setAttachments,
          );
        } catch (error) {
          setSubmitPhase("idle");
          toast.error(
            error instanceof Error
              ? error.message
              : "Error al preparar los documentos del expediente",
          );
          navigate(RouteHelpers.viewCase(workspaceId, createdCase.id));
          return;
        }
      }

      setSubmitPhase("idle");
      toast.success("Caso creado correctamente", {
        description: hadUploadFailures
          ? "El expediente está listo; revisa si algún documento no se pudo subir."
          : "Te redirigimos a los detalles.",
      });
      navigate(RouteHelpers.viewCase(workspaceId, createdCase.id));
    },
    [
      attachments,
      createExpediente,
      getDocumentsFolderId,
      navigate,
      openMigratePlan,
      track,
      uploadDraftsToFolder,
      workspaceId,
    ],
  );

  const handleFormSubmit = handleSubmit(onValidSubmit);

  const attachmentsLocked =
    submitPhase === "creating" || submitPhase === "uploading";
  const submitBusy = attachmentsLocked;

  const submitLabel = useMemo(() => {
    if (submitPhase === "creating") return "Creando expediente...";
    if (submitPhase === "uploading") return "Subiendo documentos...";
    return "Crear expediente";
  }, [submitPhase]);

  return {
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
    submitPhase,
    submitLabel,
  };
}
