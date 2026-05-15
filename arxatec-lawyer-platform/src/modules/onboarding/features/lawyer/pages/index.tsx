import { Button } from "arxatec-ui";
import { StepAbout, StepContact } from "../components";
import { useEffect, useState } from "react";
import { useTitle, useWorkspace } from "@/hooks";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { lawyerOnboardingSchema } from "../schemas";
import type { LawyerOnboardingSchemaType } from "../types";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { useMutation } from "@tanstack/react-query";
import { updateLawyerOnboarding } from "../services";

export default function LawyerOnboardingPage() {
  const [step, setStep] = useState(1);
  const { changeTitle } = useTitle();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<LawyerOnboardingSchemaType>({
    resolver: zodResolver(lawyerOnboardingSchema),
    defaultValues: {
      experience: 3,
      phone: "",
      linkedin: "",
    },
    mode: "onChange",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (request: FormData) => updateLawyerOnboarding(request),
  });

  const onSuccess = () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ONBOARDING_COMPLETED, "true");
    toast.success("Perfil completado", {
      description: "Tu perfil ha sido actualizado correctamente.",
    });
    navigate(RouteHelpers.viewCases(workspaceId!));
  };

  const onError = (error: Error) => {
    toast.error("Error al completar perfil", {
      description: error.message,
    });
  };

  const handleSkip = () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ONBOARDING_COMPLETED, "true");
    navigate(RouteHelpers.viewCases(workspaceId!));
    toast.info("Perfil omitido", {
      description:
        "Puedes completar tu perfil más tarde desde la configuración.",
    });
  };

  const handleNextStep = async () => {
    const fieldsToValidate: (keyof LawyerOnboardingSchemaType)[] = [
      "license",
      "bio",
      "experience",
    ];
    const isValid = await trigger(fieldsToValidate);

    if (isValid) {
      setStep(step + 1);
    }
  };

  const handlePreviousStep = () => setStep(step - 1);

  const onSubmit = () => {
    const data = getValues();
    const formData = new FormData();
    formData.append("license_number", data.license);
    formData.append("biography", data.bio);
    if (data.phone) formData.append("phone", data.phone);
    if (data.linkedin) formData.append("linkedin", data.linkedin);
    if (data.experience)
      formData.append("experience", data.experience.toString());
    if (data.location?.address)
      formData.append("address", data.location.address);
    if (data.location?.lat)
      formData.append("location_lat", data.location.lat.toString());
    if (data.location?.lng)
      formData.append("location_lng", data.location.lng.toString());
    if (data.avatar) formData.append("profile_image", data.avatar);

    mutate(formData, {
      onSuccess,
      onError,
    });
  };

  const handleFormSubmit = () => handleSubmit(onSubmit)();

  useEffect(() => {
    changeTitle("Introducción - Arxatec");
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold font-serif text-center mt-8">
        Bienvenido a Arxatec
      </h1>
      <p className="text-sm text-center mt-2 text-muted-foreground">
        Por favor, completa tu perfil es opcional pero ayudara a otros usuarios
        a conocerte y personalizar tu experiencia.
      </p>

      <form>
        {step === 1 && (
          <StepAbout
            handleNextStep={handleNextStep}
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />
        )}
        {step === 2 && (
          <StepContact
            handlePreviousStep={handlePreviousStep}
            onSubmit={handleFormSubmit}
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
            isSubmitting={isPending}
          />
        )}
      </form>

      <Button
        className="w-full mt-2"
        variant="ghost"
        size="sm"
        onClick={handleSkip}
        disabled={isPending}
      >
        Omitir
      </Button>
    </div>
  );
}
