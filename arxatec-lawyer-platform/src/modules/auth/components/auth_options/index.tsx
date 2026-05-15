import { Button, GoogleIsotype, MicrosoftIsotype } from "arxatec-ui";
import { AUTH_PROVIDERS, SESSION_STORAGE_KEYS } from "@/constants";
import { analytics } from "@/services/analytics";

export const AuthOptions = () => {
  const handleGoogleLogin = () => {
    analytics.track("oauth_login_initiated", { provider: AUTH_PROVIDERS.GOOGLE });
    sessionStorage.setItem(
      SESSION_STORAGE_KEYS.AUTH_PROVIDER,
      AUTH_PROVIDERS.GOOGLE
    );
    window.location.href = `${import.meta.env.VITE_API_URL}auth/login/google`;
  };
  const handleMicrosoftLogin = () => {
    analytics.track("oauth_login_initiated", { provider: AUTH_PROVIDERS.MICROSOFT });
    sessionStorage.setItem(
      SESSION_STORAGE_KEYS.AUTH_PROVIDER,
      AUTH_PROVIDERS.MICROSOFT
    );
    window.location.href = `${
      import.meta.env.VITE_API_URL
    }auth/login/microsoft`;
  };

  return (
    <div className="flex items-center  w-full flex-col my-2">
      <div className="flex items-center justify-center w-full gap-4 mb-4">
        <span className="w-full h-[1px] bg-border flex-1"></span>
        <p className="text-sm text-muted-foreground">O ingresa con</p>
        <span className="w-full h-[1px] bg-border flex-1"></span>
      </div>
      <Button
        size="sm"
        variant="outline"
        type="button"
        onClick={handleGoogleLogin}
        className="w-full"
      >
        <GoogleIsotype className="size-4" />
        Ingresar con Google
      </Button>
      <Button
        size="sm"
        variant="outline"
        type="button"
        onClick={handleMicrosoftLogin}
        className="w-full mt-2"
      >
        <MicrosoftIsotype className="size-4" />
        Ingresar con Microsoft
      </Button>
    </div>
  );
};
