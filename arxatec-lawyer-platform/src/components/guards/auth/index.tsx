import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderSplash } from "arxatec-ui";
import { ROUTES } from "@/routes/routes";
import { useAuth, useOnboardingStatus, useWorkspace } from "@/hooks";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { OauthCloudConnectionFeedback } from "@/modules/documents/features/view_documents/components/oauth_cloud_connection_feedback";

export default function Auth() {
  const { token, user, isPending, isError } = useAuth();
  const { needsDemo, needsOnboarding, isOnboardingCompleted } = useOnboardingStatus();
  const {
    workspaceId,
    isPending: isWorkspacePending,
    getRouteWithWorkspace,
    workspaceNotFound,
  } = useWorkspace();
  const location = useLocation();
  const path = location.pathname;

  if (!token || isError) {
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AUTH);
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
    return <Navigate to={ROUTES.Auth.Login} />;
  }

  if (isPending || isWorkspacePending) return <LoaderSplash />;

  if (workspaceNotFound)
    return <Navigate to={ROUTES.Error.NotFoundWorkspace} replace />;

  // Si el usuario nunca ha visto el demo, redirigir a la página de bienvenida
  if (needsDemo && path !== ROUTES.Lawyer.DemoOnboarding) {
    return (
      <Navigate
        to={{
          pathname: ROUTES.Lawyer.DemoOnboarding,
          search: location.search,
          hash: location.hash,
        }}
        replace
      />
    );
  }

  // Si el usuario necesita onboarding, redirigir a onboarding
  if (needsOnboarding && path !== ROUTES.Lawyer.LawyerOnboarding) {
    return (
      <Navigate
        to={{
          pathname: ROUTES.Lawyer.LawyerOnboarding,
          search: location.search,
          hash: location.hash,
        }}
        replace
      />
    );
  }

  // If user completed onboarding but don't have workspace, show loading
  if (
    (isOnboardingCompleted || user?.onboarding_completed) &&
    !workspaceId &&
    !isWorkspacePending
  ) {
    return <LoaderSplash />;
  }

  // Si el usuario está en la ruta raíz y tiene workspace, redirigir a casos
  if (
    workspaceId &&
    path === "/" &&
    (isOnboardingCompleted || user?.onboarding_completed)
  ) {
    const routeWithWorkspace = getRouteWithWorkspace(ROUTES.Lawyer.ViewCases);
    return (
      <Navigate
        to={{
          pathname: routeWithWorkspace,
          search: location.search,
          hash: location.hash,
        }}
        replace
      />
    );
  }

  // Si tenemos workspaceId y la ruta actual incluye ":workspace_id" (patrón de ruta),
  // redirigir a la ruta correcta con el workspaceId real
  if (workspaceId) {
    const routeWithWorkspace = getRouteWithWorkspace(path);
    // Solo redirigir si la ruta resultante es diferente a la actual
    if (routeWithWorkspace !== path) {
      return (
        <Navigate
          to={{
            pathname: routeWithWorkspace,
            search: location.search,
            hash: location.hash,
          }}
          replace
        />
      );
    }
  }

  return (
    <>
      <OauthCloudConnectionFeedback />
      <Outlet />
    </>
  );
}
