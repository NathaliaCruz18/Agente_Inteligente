import {
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  SheetDescription,
} from "arxatec-ui";
import { Form } from "./components";
import { Loader2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import type { CreateEntitySchemaType } from "./types";
import { createEntitySchema } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateEntity } from "./hooks";
import { useEffect } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreateEntitySheet: React.FC<Props> = ({ open, onClose }) => {
  const form = useForm<CreateEntitySchemaType>({
    resolver: zodResolver(createEntitySchema),
    defaultValues: {
      alias: [],
    },
  });

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const { onSubmit, isPending } = useCreateEntity(handleClose);

  useEffect(() => {
    if (open) {
      form.reset({
        alias: [],
      });
    }
  }, [open]);

  const handleFormSubmit = form.handleSubmit(
    onSubmit as (data: CreateEntitySchemaType) => void
  );

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Crear entidad</SheetTitle>
          <SheetDescription className="sr-only">
            Crea una nueva entidad para tu caso.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-2.5rem)]">
          <div className="px-4 pt-4 pb-4">
            <Form form={form} onSubmit={onSubmit} />
          </div>
        </ScrollArea>

        <SheetFooter>
          <Button disabled={isPending} onClick={handleFormSubmit} size="sm">
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserPlus className="size-4" />
            )}
            {isPending ? "Creando..." : "Crear entidad"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
