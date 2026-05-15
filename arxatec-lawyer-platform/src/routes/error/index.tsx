import * as pages from "@/modules";
import { ROUTES } from "../routes";

export const errorRoutes = {
  path: "/",
  children: [
    {
      path: ROUTES.Error.NotFound,
      element: <pages.NotFoundPage />,
    },
    {
      path: ROUTES.Error.NotFoundWorkspace,
      element: <pages.NotFoundWorkspacePage />,
    },
    {
      path: ROUTES.Error.PurchaseError,
      element: <pages.PurchaseErrorPage />,
    },
  ],
};
