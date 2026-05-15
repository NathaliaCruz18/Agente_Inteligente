import { zodResolver } from "@hookform/resolvers/zod";
import type { UpdateProfileSchemaType } from "../types";
import { updateProfileSchema } from "../schemas";
import { FormProvider, useForm } from "react-hook-form";
import { AsyncBoundary, Button } from "arxatec-ui";
import { Save } from "lucide-react";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUpdateProfile } from "../hooks";
import { getAllProfile } from "../services";
import {
  BasicProfileCard,
  ErrorState,
  LoadingState,
  ProfessionalProfileCard,
} from "../components";
import { useTitle } from "@/hooks";

export default function ViewSettingsProfilePage() {
  const { changeTitle } = useTitle();
  const { onSubmit: onUpdateProfile, isPending: isUpdating } =
    useUpdateProfile();

  const {
    data: user,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["profile-all"],
    queryFn: getAllProfile,
  });

  const methods = useForm<UpdateProfileSchemaType>({
    resolver: zodResolver(updateProfileSchema),
  });

  const { reset, setValue, handleSubmit } = methods;

  useEffect(() => {
    if (user) {
      const location =
        typeof user.latitude === "number" && typeof user.longitude === "number"
          ? {
              lat: user.latitude,
              lng: user.longitude,
              address: user.address ?? undefined,
            }
          : undefined;

      reset(
        {
          remove_profile_image: false,
          name: user.first_name,
          surname: user.last_name,
          email: user.email,
          phone: user.phone ?? "",
          gender: user.gender ?? undefined,
          biography: user.biography ?? "",
          linkedin: user.linkedin ?? "",
          speciality: user.specialty ?? "",
          license: user.license_number ?? "",
          experience: user.experience ?? 1,
          location,
        },
        {
          keepDirtyValues: true,
        }
      );
      setValue("remove_profile_image", false, { shouldDirty: false });
    }
  }, [user, reset, setValue]);

  useEffect(() => {
    changeTitle("Mi cuenta - Arxatec");
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={user}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {() => (
          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onUpdateProfile)}>
              <h1 className="text-base font-normal text-primary mb-6">
                Mi cuenta
              </h1>
              <BasicProfileCard user={user} />
              <ProfessionalProfileCard />
              <div className="flex items-center justify-end mt-6">
                <Button type="submit" disabled={isUpdating} size="sm">
                  <Save className="mr-2 h-4 w-4" />
                  {isUpdating ? "Guardando..." : "Guardar cambios"}
                </Button>
              </div>
            </form>
          </FormProvider>
        )}
      </AsyncBoundary>
    </div>
  );
}
