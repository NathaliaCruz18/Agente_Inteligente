import { Button, FormInput } from "arxatec-ui";
import { ROUTES } from "@/routes/routes";
import { Link, useNavigate } from "react-router-dom";
import { loginSchema } from "../../schemas";
import { useForm } from "react-hook-form";
import type { LoginRequest, LoginResponse } from "../../types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { login } from "../../services";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useUserStore } from "@/store";
import { AuthOptions } from "@/modules/auth/components";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { analytics } from "@/services/analytics";

export const Form = () => {
  const navigate = useNavigate();
  const setUser = useUserStore((s) => s.setUser);
  const { mutate: loginUser, isPending } = useMutation({
    mutationFn: (data: LoginRequest) => login(data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
  });

  const onSuccess = async (data: LoginResponse) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH, data.token);
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.USER_AUTH,
      JSON.stringify(data.user)
    );
    setUser(data.user);
    analytics.identify(data.user.id, {
      $name: data.user.name,
      $email: data.user.email,
    });
    analytics.track("user_logged_in");
    toast.success("Ingreso exitoso", {
      description:
        "Bienvenido a Arxatec, estamos encantados de tenerte de nuevo.",
    });

    navigate("/", { replace: true });
  };

  const onError = (error: Error) => {
    analytics.track("login_failed", { error: error.message });
    toast.error("Error al ingresar", {
      description: error.message,
    });
  };

  const onSubmit = (data: LoginRequest) => {
    loginUser(data, {
      onSuccess: async (data) => {
        await onSuccess(data);
      },
      onError,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4">
        <FormInput
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="Ej. correo@ejemplo.com"
          register={register}
          errors={errors}
          size="sm"
        />
        <div className="grid gap-2">
          <FormInput
            label="Contraseña"
            name="password"
            type="password"
            placeholder="Ej. cfaWR52$!Mja"
            register={register}
            errors={errors}
            size="sm"
          />
          <Link
            to={ROUTES.Auth.RecoverPassword}
            className="ml-auto inline-block text-sm underline-offset-4 hover:underline text-secondary-foreground"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            size="sm"
            disabled={isPending}
          >
            {isPending && <Loader2 className="size-5 animate-spin" />}
            {isPending ? "Ingresando..." : "Ingresar"}
          </Button>
          <AuthOptions />
        </div>
      </div>
      <div className="mt-4 text-center text-sm text-secondary-foreground">
        ¿No tienes una cuenta?{" "}
        <Link
          to={ROUTES.Auth.Register}
          className="underline underline-offset-4 text-foreground"
        >
          Registrarse
        </Link>
      </div>
    </form>
  );
};
