import { Button, InputOTPGroup, InputOTPSlot, InputOTP } from "arxatec-ui";
import { ROUTES } from "@/routes/routes";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyCode } from "../../services";
import type { VerifyCodeRequest } from "../../types";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Resend } from "../resend";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { analytics } from "@/services/analytics";

export const Form = () => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const { mutate: verifyCodeMutation, isPending } = useMutation({
    mutationFn: (data: VerifyCodeRequest) => verifyCode(data),
  });

  const onSuccess = () => {
    analytics.track("password_reset_code_verified");
    navigate(ROUTES.Auth.ChangePassword);
    toast.success("Verificación exitosa", {
      description:
        "Te estamos dirigindo a la página de 'cambiar contraseña', gracias por verificar tu correo electrónico.",
    });
  };

  const onError = (err: Error) => {
    analytics.track("password_reset_code_verification_failed", { error: err.message });
    toast.error("Código inválido o expirado", {
      description: err.message,
    });
  };

  const handleSubmit = () => {
    const email =
      localStorage.getItem(LOCAL_STORAGE_KEYS.TEMPORARY_EMAIL_RESET) || "";
    if (!code || code.length !== 4) {
      setError("El código debe tener 4 dígitos");
      return;
    }

    setError("");
    verifyCodeMutation({ code, email }, { onSuccess, onError });
  };

  return (
    <div>
      <div className="flex justify-center items-center">
        <InputOTP
          maxLength={4}
          pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
          value={code}
          onChange={(value) => setCode(value)}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      </div>
      {error && (
        <p className="text-sm mt-2 text-red-500 text-center">{error}</p>
      )}

      <Button
        onClick={handleSubmit}
        className="mt-6 w-full"
        disabled={isPending}
        size="sm"
      >
        {isPending && <Loader2 className="size-5 animate-spin" />}
        {isPending ? "Verificando..." : "Verificar código"}
      </Button>

      <Resend />
    </div>
  );
};
