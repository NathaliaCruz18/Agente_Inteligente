import {
  AsyncBoundary,
  Button,
  Card,
  CardContent,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { useTitle } from "@/hooks";
import { Country, Theme } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleX, Save } from "lucide-react";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  CountrySelector,
  ThemeSelector,
  TimezoneSelector,
} from "../components";
import { preferencesFormSchema } from "../schemas";
import { getPreferences, updatePreferences } from "../services";
import type { PreferencesFormValues } from "../types";

const defaultFormValues: PreferencesFormValues = {
  country: Country.PE,
  theme: Theme.SYSTEM,
  timezone: null,
};

export const LoadingState = () => <Skeleton className="w-full h-96" />;

export const ErrorState = () => (
  <StatusMessage
    title="Error al guardar las preferencias"
    description="Error al guardar las preferencias, intenta nuevamente, si el problema persiste, contacta al soporte."
    color="rose"
    icon={CircleX}
  />
);

export default function ViewSettingsPreferencesPage() {
  const { changeTitle } = useTitle();
  const queryClient = useQueryClient();

  const { data, isPending, isError } = useQuery({
    queryKey: ["preferences"],
    queryFn: getPreferences,
  });

  const methods = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesFormSchema),
    defaultValues: defaultFormValues,
  });

  const { reset, handleSubmit } = methods;

  const { mutate: submitUpdate, isPending: isUpdating } = useMutation({
    mutationFn: (body: {
      country: Country;
      theme: Theme;
      timezone: string | null;
    }) => updatePreferences(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["preferences"] });
      queryClient.invalidateQueries({ queryKey: ["theme"] });
      toast.success("Preferencias actualizadas");
    },
    onError: (error: Error) => {
      toast.error("Error al guardar preferencias", {
        description: error.message,
      });
    },
  });

  useEffect(() => {
    changeTitle("Preferencias - Arxatec");
  }, [changeTitle]);

  useEffect(() => {
    if (data) {
      reset({
        country: data.country as Country,
        theme: data.theme as Theme,
        timezone: data.timezone ?? null,
      });
    }
  }, [data, reset]);

  const onSubmit = (values: PreferencesFormValues) => {
    submitUpdate({
      country: values.country,
      theme: values.theme,
      timezone: values.timezone,
    });
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <h1 className="text-base font-normal text-primary mb-6">Preferencias</h1>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {() => (
          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Card>
                <CardContent>
                  <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CountrySelector />
                    <TimezoneSelector />
                  </div>
                  <ThemeSelector />
                </CardContent>
              </Card>
              <div className="flex items-center justify-end">
                <Button
                  type="submit"
                  className="mt-4 w-fit"
                  size="sm"
                  disabled={isUpdating}
                >
                  <Save className="size-4" />
                  {isUpdating ? "Guardando..." : "Guardar cambios"}
                </Button>
              </div>
            </form>
          </FormProvider>
        )}
      </AsyncBoundary>
    </div>
  );
}
