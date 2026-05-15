import { Button, InputOTPGroup, InputOTPSlot, InputOTP } from "arxatec-ui";
import { Resend } from "../";
import { useMutation } from "@tanstack/react-query";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { toast } from "sonner";
import { useState } from "react";
import { verifyCode } from "../../services";
import type { VerifyCodeRequest } from "../../types";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes/routes";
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
    analytics.track("account_verified");
    navigate(ROUTES.Auth.Login);
    toast.success("Cuenta verificada exitosamente", {
      description:
        "Te estamos dirigindo a la página de 'ingresar', gracias por registrate.",
    });
  };

  const onError = (err: Error) => {
    analytics.track("account_verification_failed", { error: err.message });
    toast.error("Código inválido o expirado", {
      description: err.message,
    });
  };

  const handleSubmit = () => {
    const email =
      localStorage.getItem(LOCAL_STORAGE_KEYS.TEMPORARY_EMAIL) || "";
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
