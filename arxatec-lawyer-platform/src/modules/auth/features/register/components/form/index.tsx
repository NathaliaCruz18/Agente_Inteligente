import { Button, FormInput } from "arxatec-ui";
import { ROUTES } from "@/routes/routes";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { registerSchema } from "../../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import type { RegisterSchemaType } from "../../types";
import { useMutation } from "@tanstack/react-query";
import { register as registerService } from "../../services";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthOptions } from "@/modules/auth/components";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { analytics } from "@/services/analytics";

export const Form = () => {
  const navigate = useNavigate();
  const { mutate: registerUser, isPending } = useMutation({
    mutationFn: registerService,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const onSuccess = () => {
    analytics.track("user_registered", { method: "email" });
    navigate(ROUTES.Auth.VerifyAccount);
    toast.success("Usuario registrado correctamente", {
      description:
        "Por favor, verifica tu correo electrónico para activar tu cuenta.",
    });
  };

  const onError = (error: Error) => {
    analytics.track("registration_failed", { error: error.message });
    toast.error("Error al registrar usuario", {
      description: error.message,
    });
  };

  const onSubmit = (data: RegisterSchemaType) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.TEMPORARY_EMAIL, data.email);
    registerUser(data, {
      onSuccess,
      onError,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Nombre"
              name="first_name"
              type="text"
              placeholder="Ej. Juan"
              register={register}
              errors={errors}
              size="sm"
            />

            <FormInput
              label="Apellido"
              name="last_name"
              type="text"
              placeholder="Ej. Perez"
              register={register}
              errors={errors}
              size="sm"
            />
          </div>
          <FormInput
            label="Correo electrónico"
            name="email"
            type="email"
            placeholder="Ej. correo@ejemplo.com"
            register={register}
            errors={errors}
            size="sm"
          />

          <FormInput
            label="Contraseña"
            name="password"
            type="password"
            placeholder="Ej. cfaWR52$!Mja"
            register={register}
            errors={errors}
            size="sm"
          />

          <FormInput
            label="Confirmar contraseña"
            name="confirm_password"
            type="password"
            placeholder="Ej. cfaWR52$!Mja"
            register={register}
            errors={errors}
            size="sm"
          />
          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              className="w-full"
              size="sm"
              disabled={isPending}
            >
              {isPending && <Loader2 className="size-5 animate-spin" />}
              {isPending ? "Registrando..." : "Registrarse"}
            </Button>
            <AuthOptions />
          </div>
        </div>
      </div>
      <div className="mt-4 text-center text-sm text-secondary-foreground">
        ¿Ya tienes una cuenta?{" "}
        <Link
          to={ROUTES.Auth.Login}
          className="underline underline-offset-4 text-foreground"
        >
          Ingresar
        </Link>
      </div>
    </form>
  );
};
