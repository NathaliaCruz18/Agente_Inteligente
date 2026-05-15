import { QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { createQueryClient } from "@/utilities";
import { Toaster } from "arxatec-ui";
import { useDarkmode } from "@/hooks";
import { MigratePlanDialog } from "@/components/ui";

interface Props {
  children: React.ReactNode;
}

function CoreThemeBootstrap({ children }: Props) {
  useDarkmode();
  return children;
}

export default function Core({ children }: Props) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <CoreThemeBootstrap>{children}</CoreThemeBootstrap>
      <Toaster visibleToasts={1} expand={false} dir="ltr" />
      <MigratePlanDialog />
    </QueryClientProvider>
  );
}
