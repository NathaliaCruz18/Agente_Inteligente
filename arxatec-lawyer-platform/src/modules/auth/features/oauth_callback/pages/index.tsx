import { LoaderSplash } from "arxatec-ui";
import { getOAuthCallback } from "../services";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useTitle } from "@/hooks";
import { type User } from "@/types";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes/routes";
import { useUserStore } from "@/store";
import { toast } from "sonner";
import { LOCAL_STORAGE_KEYS, SESSION_STORAGE_KEYS } from "@/constants";
import { analytics } from "@/services/analytics";

export default function OAuthCallbackPage() {
  const { changeTitle } = useTitle();
  const setUser = useUserStore((s) => s.setUser);
  const navigate = useNavigate();
  const { data, isLoading, isError, error, isSuccess } = useQuery({
    queryKey: ["oauth-callback"],
    queryFn: () => {
      const provider = sessionStorage.getItem(
        SESSION_STORAGE_KEYS.AUTH_PROVIDER
      );
      if (!provider) {
        toast.error("Error al iniciar sesión, no se encontró el proveedor");
        navigate(ROUTES.Auth.Login, { replace: true });
        return;
      }
      return getOAuthCallback({ provider });
    },
  });

  useEffect(() => {
    if (isSuccess && data && !isLoading && !isError) {
      const { user, token } = data;
      const userData: User = {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        creation_timestamp: user.creation_timestamp,
        profile_image: user.profile_image,
        onboarding_completed: user.onboarding_completed,
        has_seen_demo: user.has_seen_demo,
      };
      localStorage.setItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH, token);
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.USER_AUTH,
        JSON.stringify(userData)
      );
      setUser(userData);
      const provider = sessionStorage.getItem(SESSION_STORAGE_KEYS.AUTH_PROVIDER) ?? "oauth";
      analytics.identify(userData.id, { $name: userData.name, $email: userData.email });
      analytics.track("user_logged_in", { method: provider });
      // Navegar a la ruta raíz. El guard Auth y el hook useWorkspace se encargarán
      // automáticamente de cargar/crear el workspace y redirigir a la ruta correcta
      navigate("/", { replace: true });
    }
    if (isError && error) {
      const provider = sessionStorage.getItem(SESSION_STORAGE_KEYS.AUTH_PROVIDER) ?? "oauth";
      analytics.track("oauth_login_failed", { provider, error: error.message });
      toast.error("Error al iniciar sesión con Google");
      navigate(ROUTES.Auth.Login);
    }
  }, [data, isLoading, isError]);

  useEffect(() => {
    changeTitle("Redirigiendo a la aplicación...");
  }, []);
  return <LoaderSplash />;
}
