import {
  Button,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Sheet,
  Skeleton,
  StatusMessage,
  AsyncBoundary,
} from "arxatec-ui";
import {
  Calendar1Icon,
  DownloadIcon,
  FilePlus2,
  FileText,
  FileTextIcon,
  FileX,
  FolderOpen,
  StickyNote,
} from "lucide-react";
import { getCaseExplore } from "../../services";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { TakeCaseDialog } from "../take_case_dialog";
import { useState } from "react";
import { handleDownload } from "@/utilities";
interface Props {
  id: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const LoadingState = () => {
  return <Skeleton className="w-full h-42 rounded-md" />;
};
const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrio un error "
      description="Ocurrió un error al cargar el caso, intenta nuevamente, si el problema persiste, contacta al soporte."
      color="rose"
      icon={FileX}
    />
  );
};

export const PreviewCaseSheet = ({ id, open, setOpen }: Props) => {
  const [openTakeCaseDialog, setOpenTakeCaseDialog] = useState(false);
  const { data, isPending, isError } = useQuery({
    queryKey: ["preview-case", id],
    queryFn: () => getCaseExplore(id as string),
    enabled: !!id,
  });

  const handleDownloadAttachment = async (url: string, name: string) => {
    await handleDownload(url, name);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Vista previa del caso</SheetTitle>
            <SheetDescription>
              Aquí podrás ver el resumen del caso para decidir si tomarlo o no.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <AsyncBoundary
              isLoading={isPending}
              isError={isError}
              data={data}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
            >
              {() => (
                <div className=" space-y-2">
                  <div>
                    <span className="flex items-center gap-2">
                      <FileText className="size-4" />
                      <p className="text-sm font-semibold">Título </p>
                    </span>
                    <p className="text-sm text-muted-foreground bg-card rounded-md p-2 border mt-2">
                      {data?.case?.title}
                    </p>
                  </div>

                  <div className="w-full">
                    <span className="flex items-center gap-2">
                      <StickyNote className="size-4" />
                      <p className="text-sm font-semibold">Descripción</p>
                    </span>
                    <p className="text-sm text-muted-foreground bg-card  rounded-md p-2 border mt-2 w-full">
                      {data?.case?.description || "Sin descripción"}
                    </p>
                  </div>

                  <div>
                    <span className="flex items-center gap-2">
                      <Calendar1Icon className="size-4" />
                      <p className="text-sm font-semibold">Fecha de creación</p>
                    </span>
                    <p className="text-sm text-muted-foreground bg-card rounded-md p-2 border mt-2">
                      {formatDate(
                        data?.case?.created_at || new Date(),
                        "dd 'de' MMMM 'del' yyyy",
                        {
                          locale: es,
                        }
                      )}
                    </p>
                  </div>

                  <div>
                    <span className="flex items-center gap-2">
                      <FolderOpen className="size-4" />
                      <p className="text-sm font-semibold">
                        Documentos adjuntados
                      </p>
                    </span>
                    {data?.files?.length === 0 && (
                      <p className="text-sm text-muted-foreground bg-card rounded-md p-2 border mt-2 w-full text-center">
                        No hay documentos adjuntados
                      </p>
                    )}
                    {data?.files && data?.files?.length > 0 && (
                      <div className="rounded-md bg-card border mt-2 overflow-hidden divide-y">
                        {data?.files?.map((file) => (
                          <div className="p-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="bg-accent rounded-md p-2">
                                <FileTextIcon className="size-4 flex-none" />
                              </div>
                              <div className="flex flex-col">
                                <p className="text-sm text-muted-foreground">
                                  {file.name}
                                </p>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(
                                    file.created_at,
                                    "dd 'de' MMMM 'del' yyyy",
                                    {
                                      locale: es,
                                    }
                                  )}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              onClick={() =>
                                handleDownloadAttachment(file.url, file.name)
                              }
                            >
                              <DownloadIcon className="size-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </AsyncBoundary>
          </div>
          {data && !isPending && !isError && (
            <SheetFooter>
              <Button
                className="w-full"
                onClick={() => setOpenTakeCaseDialog(true)}
              >
                <FilePlus2 />
                Tomar caso
              </Button>
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>
      <TakeCaseDialog
        open={openTakeCaseDialog}
        setOpen={setOpenTakeCaseDialog}
        titleCase={data?.case.title || ""}
        id={id}
      />
    </>
  );
};
