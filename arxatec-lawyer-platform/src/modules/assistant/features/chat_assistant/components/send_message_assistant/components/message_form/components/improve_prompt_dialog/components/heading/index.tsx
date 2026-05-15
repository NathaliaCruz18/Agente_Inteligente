import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";

export const Heading = () => (
  <DialogHeader>
    <DialogTitle className="flex items-center gap-2">Mejorar tu consulta</DialogTitle>
    <DialogDescription>
      Preguntas que puedes tener en cuenta para acotar mejor tu consulta jurídica
      antes de enviarla al asistente.
    </DialogDescription>
  </DialogHeader>
);
