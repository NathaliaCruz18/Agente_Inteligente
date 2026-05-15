import { ROUTES } from "../routes";
import * as pages from "@/modules";

export const publicRoutes = {
  path: "/",
  children: [
    {
      path: ROUTES.Public.ViewPublicProfile,
      element: <pages.ViewPublicProfilePage />,
    },
  ],
};
