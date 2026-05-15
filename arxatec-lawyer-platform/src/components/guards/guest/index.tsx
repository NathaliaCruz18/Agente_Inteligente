import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderSplash } from "arxatec-ui";
import { ROUTES } from "@/routes/routes";
import { useAuth, useWorkspace } from "@/hooks";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export default function Guest() {
  const location = useLocation();
  const { token, isPending, isError, user } = useAuth();
  const {
    workspaceId,
    isPending: isWorkspacePending,
    getRouteWithWorkspace,
    workspaceNotFound,
  } = useWorkspace();

  const currentPath = location.pathname;

  const isAuthRoute =
    currentPath.includes(ROUTES.Auth.Login) ||
    currentPath.includes(ROUTES.Auth.Register) ||
    currentPath.includes(ROUTES.Auth.RecoverPassword) ||
    currentPath.includes(ROUTES.Auth.ChangePassword);

  if (isError) {
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.USER_AUTH);
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);

    if (currentPath.includes(ROUTES.Auth.Login)) {
      window.location.reload();
      return null;
    }

    return <Navigate to={ROUTES.Auth.Login} replace />;
  }

  if (!token && workspaceId) {
    window.localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
  }

  if (workspaceNotFound)
    return <Navigate to={ROUTES.Error.NotFoundWorkspace} replace />;

  if (token && (isPending || isWorkspacePending)) return <LoaderSplash />;

  if (isAuthRoute && user) {
    const targetRoute = getRouteWithWorkspace(ROUTES.Lawyer.ViewCases);
    return <Navigate to={targetRoute} replace />;
  }

  return <Outlet />;
}
