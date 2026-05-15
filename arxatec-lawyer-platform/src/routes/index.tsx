import { createBrowserRouter } from "react-router-dom";
import { authRoutes } from "./auth";
import { errorRoutes } from "./error";
import { appRoutes } from "./app";
import { publicRoutes } from "./public";
import * as pages from "@/modules";
import AnalyticsProvider from "@/components/layout/analytics_provider";

const router = createBrowserRouter(
  [
    {
      element: <AnalyticsProvider />,
      errorElement: <pages.InternalErrorPage />,
      children: [authRoutes, appRoutes, errorRoutes, publicRoutes],
    },
  ],
  {
    future: {
      v7_fetcherPersist: true,
    },
  }
);

export default router;
