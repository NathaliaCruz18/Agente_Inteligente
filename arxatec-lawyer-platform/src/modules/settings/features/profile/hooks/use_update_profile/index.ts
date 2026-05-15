import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../../services";
import { toast } from "sonner";
import type { UpdateProfileSchemaType } from "../../types";
import { getProfile } from "@/services";
import { useUserStore } from "@/store";
import type { User } from "@/types";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const setUser = useUserStore((s) => s.setUser);

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: FormData) => updateProfile(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile-all"] });
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      // await queryClient.invalidateQueries({ queryKey: ["lawyer-license"] });
      let userData: User | null = null;
      try {
        const profile = await queryClient.fetchQuery({
          queryKey: ["profile"],
          queryFn: getProfile,
        });

        userData = {
          id: profile.id,
          name: `${profile.first_name} ${profile.last_name}`,
          email: profile.email,
          creation_timestamp: profile.creation_timestamp,
          profile_image: profile.profile_image,
          onboarding_completed: profile.onboarding_completed,
        };
      } catch {
        userData = null;
      }

      if (userData) {
        setUser(userData);
        localStorage.setItem(
          LOCAL_STORAGE_KEYS.USER_AUTH,
          JSON.stringify(userData)
        );
      }
      toast.success("Perfil actualizado", {
        description:
          "Tu información personal ha sido actualizada correctamente.",
      });
    },
    onError: (error: Error) => {
      toast.error("Error al actualizar perfil", {
        description: error.message,
      });
    },
  });

  const onSubmit = (data: UpdateProfileSchemaType) => {
    const formData = new FormData();
    if (data.avatar) {
      formData.append("profile_image", data.avatar);
    } else if (data.remove_profile_image === true) {
      formData.append("remove_profile_image", "true");
    }
    formData.append("first_name", data.name);
    formData.append("last_name", data.surname);
    // email is usually read-only
    if (data.phone && data.phone.trim())
      formData.append("phone", data.phone.trim());
    if (data.gender) formData.append("gender", data.gender);
    if (data.biography && data.biography.trim())
      formData.append("biography", data.biography.trim());
    if (data.license && data.license.trim())
      formData.append("license_number", data.license.trim());
    if (data.linkedin && data.linkedin.trim())
      formData.append("linkedin", data.linkedin.trim());
    if (data.speciality && data.speciality.trim())
      formData.append("speciality", data.speciality.trim());
    if (typeof data.experience === "number")
      formData.append("experience", data.experience.toString());

    if (data.location) {
      if (data.location.address)
        formData.append("address", data.location.address);
      if (typeof data.location.lat === "number")
        formData.append("location_lat", data.location.lat.toString());
      if (typeof data.location.lng === "number")
        formData.append("location_lng", data.location.lng.toString());
    }

    mutate(formData);
  };

  return { onSubmit, isPending, isSuccess };
};
