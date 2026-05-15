import { useQuery } from "@tanstack/react-query";
import {
  AsyncBoundary,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  BookMarked,
  Briefcase,
  FileText,
  FolderTree,
  Globe2,
  History,
  ShieldCheck,
} from "lucide-react";
import type React from "react";

import type { LegalDocumentItem } from "../../types";
import { getLegalDocument } from "../../services";
import { DetailField, ErrorState, LoadingState } from "./components";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string | undefined;
  documentId: string | null;
}

const formatDateTime = (iso: string) =>
  format(new Date(iso), "dd MMMM 'del' yyyy", { locale: es });

export const DetailDocumentSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  workspaceId,
  documentId,
}) => {
  const { data, isPending, isError } = useQuery({
    queryKey: ["legal-document", workspaceId, documentId],
    queryFn: () => getLegalDocument(workspaceId!, documentId!),
    enabled: open && !!documentId && !!workspaceId,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Detalle del documento</SheetTitle>
          <SheetDescription className="sr-only">
            Metadatos y datos del documento legal seleccionado.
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
            {(doc: LegalDocumentItem) => (
              <div className="space-y-2">
                <DetailField
                  icon={FileText}
                  label="Título"
                  value={doc.title || "—"}
                />
                <DetailField
                  icon={Globe2}
                  label="Jurisdicción"
                  value={doc.jurisdiction || "—"}
                />
                <DetailField
                  icon={Briefcase}
                  label="Área legal"
                  value={doc.legal_area || "—"}
                />
                <DetailField
                  icon={FolderTree}
                  label="Subárea"
                  value={doc.subarea || "—"}
                />
                <DetailField
                  icon={BookMarked}
                  label="Fuente"
                  value={doc.source || "—"}
                />
                <DetailField
                  icon={ShieldCheck}
                  label="Estado"
                  value={doc.status || "—"}
                />
                <DetailField
                  icon={History}
                  label="Última actualización"
                  value={formatDateTime(doc.updated_at)}
                />
              </div>
            )}
          </AsyncBoundary>
        </div>
      </SheetContent>
    </Sheet>
  );
};
