import * as guard from "@/components/guards";
import * as layout from "@/components/layout";
import * as pages from "@/modules";
import { ROUTES } from "@/routes/routes";
import { Navigate } from "react-router-dom";

export const authRoutes = {
  path: "/",
  element: <guard.Guest />,
  children: [
    {
      element: <layout.Auth />,
      children: [
        {
          path: "/",
          element: <Navigate to={ROUTES.Auth.Login} replace />,
        },
        {
          path: ROUTES.Auth.Login,
          element: <pages.LoginPage />,
        },
        {
          path: ROUTES.Auth.Register,
          element: <pages.RegisterPage />,
        },
        {
          path: ROUTES.Auth.VerifyAccount,
          element: <pages.VerifyAccountPage />,
        },
        {
          path: ROUTES.Auth.RecoverPassword,
          element: <pages.RecoverPasswordPage />,
        },
        {
          path: ROUTES.Auth.VerifyPasswordReset,
          element: <pages.VerifyPasswordResetPage />,
        },
        {
          path: ROUTES.Auth.ChangePassword,
          element: <pages.ChangePasswordPage />,
        },
      ],
    },
    {
      path: ROUTES.Auth.OAuthCallback,
      element: <pages.OAuthCallbackPage />,
    },
  ],
};
