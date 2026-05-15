import * as guard from "@/components/guards";
import * as layout from "@/components/layout";
import * as pages from "@/modules";
import { lawyerRoutes } from "../lawyer";
import { ROUTES } from "../routes";

export const appRoutes = {
  path: "/",
  element: <guard.Auth />,
  children: [
    {
      path: ROUTES.Lawyer.DemoOnboarding,
      element: <pages.DemoOnboardingPage />,
    },
    {
      element: <layout.Onboarding />,
      children: [
        {
          path: ROUTES.Lawyer.LawyerOnboarding,
          element: <pages.LawyerOnboardingPage />,
        },
      ],
    },
    {
      element: <layout.Sidebar />,
      children: [lawyerRoutes],
    },
  ],
};
