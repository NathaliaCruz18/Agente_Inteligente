import {
  Button,
  LocationInput,
  type LocationData,
  FormInput,
} from "arxatec-ui";
import { ArrowLeftIcon, Loader2 } from "lucide-react";
import { ProfileImage } from "../profile_image";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
  UseFormSetValue,
} from "react-hook-form";
import type { LawyerOnboardingSchemaType } from "../../types";
import { useAuth } from "@/hooks";

interface Props {
  handlePreviousStep: () => void;
  onSubmit: () => void;
  register: UseFormRegister<LawyerOnboardingSchemaType>;
  errors: FieldErrors<LawyerOnboardingSchemaType>;
  watch: UseFormWatch<LawyerOnboardingSchemaType>;
  setValue: UseFormSetValue<LawyerOnboardingSchemaType>;
  isSubmitting?: boolean;
}

export const StepContact: React.FC<Props> = ({
  handlePreviousStep,
  onSubmit,
  register,
  errors,
  watch,
  setValue,
  isSubmitting = false,
}) => {
  const { user } = useAuth();
  const location = watch("location");
  const avatar = watch("avatar");

  const handleLocationChange = (newLocation: LocationData | undefined) => {
    setValue("location", newLocation as LocationData | undefined);
  };

  const handleAvatarChange = (file: File | undefined) => {
    setValue("avatar", file);
  };

  const fallbackText = `${user?.name
    .split(" ")
    .map((word) => word[0])
    .join("")}`;

  return (
    <div className="mt-8 space-y-4">
      <ProfileImage
        value={avatar}
        onChange={handleAvatarChange}
        fallbackText={fallbackText}
      />

      <FormInput
        label="Número de celular"
        name="phone"
        placeholder="Ej. +51 999999999"
        register={register}
        errors={errors}
        className="w-full"
        optional
        size="sm"
      />

      <FormInput
        label="LinkedIn"
        name="linkedin"
        placeholder="Ej. https://linkedin.com/in/carlos-rodriguez-abogado"
        register={register}
        errors={errors}
        className="w-full"
        optional
        size="sm"
      />

      <LocationInput
        size="sm"
        value={location}
        onChange={handleLocationChange}
      />

      <div className="flex items-center justify-between gap-2 mt-8">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handlePreviousStep}
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
        <Button
          type="button"
          className="flex-1"
          size="sm"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? "Completando..." : "Completar perfil"}
        </Button>
      </div>
    </div>
  );
};
