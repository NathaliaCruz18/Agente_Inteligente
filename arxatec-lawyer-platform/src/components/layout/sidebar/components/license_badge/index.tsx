import { ShieldCheck, ShieldX, UserCog } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { AsyncBoundary, Badge, Skeleton } from "arxatec-ui";
import { verifyLicense } from "@/services";
import { cn } from "@/utilities";

export const LicenseBadge = () => {
  const { data, isPending, isError } = useQuery({
    queryKey: ["lawyer-license"],
    queryFn: () => verifyLicense(),
    retry: false,
  });

  return (
    <AsyncBoundary
      isLoading={isPending}
      isError={isError}
      data={data}
      ErrorComponent={
        <Badge variant="secondary" className="w-full">
          <UserCog className="size-4" />
          No se pudo verificar la colegiatura
        </Badge>
      }
      LoadingComponent={<Skeleton className="h-6 w-full rounded-md" />}
    >
      {(license) => (
        <Badge
          variant="secondary"
          className={cn(
            "w-full",
            license.enable
              ? "text-license-valid-foreground bg-license-valid-background"
              : "text-license-invalid-foreground bg-license-invalid-background"
          )}
        >
          {license.enable ? (
            <>
              <ShieldCheck className="size-4" />
              Colegiatura habilitada
            </>
          ) : (
            <>
              <ShieldX className="size-4" />
              Colegiatura no habilitada
            </>
          )}
        </Badge>
      )}
    </AsyncBoundary>
  );
};
