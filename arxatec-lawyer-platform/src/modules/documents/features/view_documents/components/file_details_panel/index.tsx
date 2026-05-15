import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Skeleton,
  StatusMessage,
  Sheet,
  SheetContent,
} from "arxatec-ui";
import { useUserStore } from "@/store";
import { File, FileX, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getFile } from "../../services";
import { format } from "date-fns";
import { formatBytes } from "@/utilities";
import { es } from "date-fns/locale";
import type { FileType } from "@/types";
import { useMediaQuery } from "@/hooks";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { cn } from "@/utilities/class";
import { motion } from "motion/react";

const ErrorState = () => (
  <div className="p-4">
    <StatusMessage
      title="Al parecer sucedio un error"
      description="Intenta recargar la página o en otro momento, si el problema persiste contacta con soporte."
      icon={FileX}
      size="sm"
    />
  </div>
);

const LoadingState = () => (
  <div className="p-4">
    <Skeleton className="w-full h-48" />
  </div>
);

interface Props {
  open: { active: boolean; type: FileType | null; id: string | null };
  setOpen: (open: {
    active: boolean;
    type: FileType | null;
    id: string | null;
  }) => void;
}

export const FileDetailsPanel: React.FC<Props> = ({ open, setOpen }) => {
  const user = useUserStore((s) => s.user);
  const isMobile = useMediaQuery("(max-width: 700px)");
  const { workspaceId } = useDocumentsParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["file-data", open.id],
    queryFn: () => getFile(workspaceId!, open.id!),
    enabled: open.active && !!open.id,
  });

  const handleClose = () => setOpen({ active: false, type: null, id: null });

  const panelContent = (
    <>
      <div className="flex items-center gap-4 justify-between border-b p-2">
        <div className="items-center flex gap-2 w-full overflow-hidden">
          <File className="size-4 shrink-0" />
          <h2 className="text-sm font-normal text-primary truncate line-clamp-1 ">
            {isPending
              ? "Cargando..."
              : isError
              ? "Sucedio un error"
              : data?.name}
          </h2>
        </div>
        {!isMobile && (
          <Button
            size="sm"
            className="size-7"
            variant="ghost"
            onClick={handleClose}
          >
            <X className="size-4" />
          </Button>
        )}
      </div>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {(file) => (
          <div className="divide-y">
            <div className="p-2">
              <File
                fill="var(--muted-foreground)"
                className="size-16 text-muted-foreground mx-auto my-10"
              />
              <div>
                <h3 className="text-sm font-semibold">Usuarios con acceso</h3>
                <div className="mt-2">
                  <Avatar>
                    {user?.profile_image && (
                      <AvatarImage src={user.profile_image} alt={user.name} />
                    )}
                    <AvatarFallback className="uppercase">
                      {user?.name?.[0]}
                      {user?.name?.[1]}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-sm text-muted-foreground mt-1">
                    Privado para tí
                  </p>
                </div>
              </div>
            </div>
            <div className="p-2">
              <h3 className="text-sm font-semibold">Detalles del archivo</h3>
              <div className="space-y-2 mt-4">
                <div className="text-xs">
                  <h4 className="text-foreground font-semibold">Tamaño</h4>
                  <p className="text-muted-foreground">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <div className="text-xs">
                  <h4 className="text-foreground font-semibold">
                    Tipo de archivo
                  </h4>
                  <div className="text-muted-foreground">
                    <Badge variant="secondary" className="w-full">
                      <span className="truncate text-left text-ellipsis block">
                        {file?.mime_type || "Desconocido"}
                      </span>
                    </Badge>
                  </div>
                </div>
                <div className="text-xs">
                  <h4 className="text-foreground font-semibold">Creado</h4>
                  <p className="text-muted-foreground">
                    {file.created_at
                      ? format(
                          new Date(file?.created_at || ""),
                          "dd 'de' MMMM 'de' yyyy",
                          { locale: es }
                        )
                      : "Desconocido"}
                  </p>
                </div>
                <div className="text-xs">
                  <h4 className="text-foreground font-semibold">Modificado</h4>
                  <p className="text-muted-foreground">
                    {file.updated_at
                      ? format(
                          new Date(file?.updated_at || ""),
                          "dd 'de' MMMM 'de' yyyy",
                          { locale: es }
                        )
                      : "Desconocido"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </AsyncBoundary>
    </>
  );

  if (isMobile) {
    return (
      <Sheet
        open={open.active}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleClose();
          }
        }}
      >
        <SheetContent
          side="right"
          className={cn(
            "w-full sm:max-w-md p-0 overflow-hidden",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
            "data-[state=open]:duration-300 data-[state=closed]:duration-300"
          )}
        >
          <motion.div
            className="bg-card h-full flex flex-col"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
          >
            {panelContent}
          </motion.div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="pr-4 pt-4 h-full">
      <motion.div
        className="bg-card rounded-md border h-full"
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
      >
        {panelContent}
      </motion.div>
    </div>
  );
};
