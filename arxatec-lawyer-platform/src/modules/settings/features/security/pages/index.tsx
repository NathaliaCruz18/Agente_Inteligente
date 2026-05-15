import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { ChangePasswordSchemaType } from "../types";
import { changePasswordSchema } from "../schemas";
import { useChangePassword } from "../hooks";
import { Button, Card, CardContent, FormInput } from "arxatec-ui";
import { Save } from "lucide-react";
import { useTitle } from "@/hooks";
import { useEffect } from "react";

export default function ViewSettingsSecurityPage() {
  const { changeTitle } = useTitle();
  const { onSubmit: onChangePassword, isPending: isChangingPassword } =
    useChangePassword();
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: errorsPassword },
  } = useForm<ChangePasswordSchemaType>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    changeTitle("Seguridad - Arxatec");
  }, []);
  return (
    <form
      className="max-w-4xl mx-auto"
      onSubmit={handleSubmitPassword((data) => {
        onChangePassword(data);
        resetPassword();
      })}
    >
      <h1 className="text-base font-normal text-primary mb-6">
        Cambiar contraseña
      </h1>
      <Card>
        <CardContent>
          <div className="space-y-4">
            <FormInput<ChangePasswordSchemaType>
              label="Contraseña actual"
              name="current_password"
              type="password"
              placeholder="Ej. acTfd25#15%!rg"
              register={registerPassword}
              errors={errorsPassword}
              size="sm"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput<ChangePasswordSchemaType>
                label="Nueva contraseña"
                name="new_password"
                type="password"
                placeholder="Ej. wwePa@ffwwll32f"
                register={registerPassword}
                errors={errorsPassword}
                size="sm"
              />
              <FormInput<ChangePasswordSchemaType>
                label="Confirmar nueva contraseña"
                name="confirm_new_password"
                type="password"
                placeholder="Ej. wwePa@ffwwll32f"
                register={registerPassword}
                errors={errorsPassword}
                size="sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex items-center justify-end mt-4">
        <Button type="submit" disabled={isChangingPassword} size="sm">
          <Save className="mr-2 h-4 w-4" />
          {isChangingPassword ? "Cambiando..." : "Cambiar contraseña"}
        </Button>
      </div>
    </form>
  );
}
