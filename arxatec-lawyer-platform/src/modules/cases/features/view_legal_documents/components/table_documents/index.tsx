import {
  Badge,
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";
import type { LegalDocumentItem } from "../../types";
import {
  LegalAreaIcon,
  resolveCanonicalLegalArea,
} from "@/types/legal_documents";
import {
  Briefcase,
  Calendar,
  Ellipsis,
  Eye,
  File,
  FileText,
  FolderTree,
  LayoutGrid,
  Menu,
  ShieldCheck,
} from "lucide-react";
import type React from "react";
import { es } from "date-fns/locale";
import { format } from "date-fns";

interface Props {
  documents: LegalDocumentItem[];
  onOpenDocumentPreview: (doc: LegalDocumentItem) => void;
  onOpenDocumentDetails: (doc: LegalDocumentItem) => void;
}

const legalAreaIconFor = (area: string | null | undefined) => {
  const canonical = resolveCanonicalLegalArea(area);
  if (canonical) return LegalAreaIcon[canonical];
  return LayoutGrid;
};

export const TableDocuments: React.FC<Props> = ({
  documents,
  onOpenDocumentPreview,
  onOpenDocumentDetails,
}) => {
  return (
    <Table className="w-full table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="min-w-0 px-4">
            <span className="flex items-center gap-2">
              <FileText className="size-4 text-muted-foreground" />
              Título
            </span>
          </TableHead>

          <TableHead className="hidden w-[140px]! md:table-cell">
            <span className="flex items-center gap-2">
              <Briefcase className="size-4 text-muted-foreground" />
              Área
            </span>
          </TableHead>

          <TableHead className="hidden w-[180px]! lg:table-cell">
            <span className="flex items-center gap-2">
              <FolderTree className="size-4 text-muted-foreground" />
              Subárea
            </span>
          </TableHead>

          <TableHead className="w-[110px]!">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-muted-foreground" />
              Estado
            </span>
          </TableHead>

          <TableHead className="hidden w-[130px]! md:table-cell">
            <span className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              Fecha
            </span>
          </TableHead>
          <TableHead className="w-[50px]! text-center">
            <Menu className="size-4 text-muted-foreground" />
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {documents.map((doc) => {
          const AreaIcon = legalAreaIconFor(doc.legal_area);
          return (
            <ContextMenu key={doc.document_id}>
              <ContextMenuTrigger asChild>
                <TableRow
                  onClick={() => {
                    onOpenDocumentPreview(doc);
                  }}
                  className="cursor-pointer"
                >
                  <TableCell className="min-w-0 font-medium">
                    <span
                      className="block line-clamp-2 wrap-break-word"
                      title={doc.title}
                    >
                      {doc.title}
                    </span>
                  </TableCell>

                  <TableCell className="hidden min-w-0 md:table-cell">
                    <p
                      className="truncate text-sm text-muted-foreground"
                      title={doc.legal_area || "No especificado"}
                    >
                      <Badge
                        variant="secondary"
                        className="inline-flex max-w-full items-center gap-1.5"
                      >
                        <AreaIcon
                          className={
                            doc.legal_area
                              ? "size-4 shrink-0"
                              : "size-4 shrink-0 text-muted-foreground"
                          }
                        />
                        <span className="truncate">
                          {doc.legal_area || "—"}
                        </span>
                      </Badge>
                    </p>
                  </TableCell>

                  <TableCell className="hidden min-w-0 lg:table-cell">
                    <Badge variant="secondary">
                      <span title={doc.subarea || "No especificado"}>
                        {doc.subarea || "—"}
                      </span>
                    </Badge>
                  </TableCell>

                  <TableCell className="min-w-0 w-[110px]!">
                    <p
                      className="truncate text-sm text-muted-foreground"
                      title={doc.status || "No especificado"}
                    >
                      {doc.status || "—"}
                    </p>
                  </TableCell>

                  <TableCell className="hidden min-w-0 md:table-cell">
                    <p className="truncate text-sm text-muted-foreground">
                      {format(
                        new Date(doc.effective_date),
                        "dd 'de' MMMM 'del' yyyy",
                        {
                          locale: es,
                        },
                      )}
                    </p>
                  </TableCell>

                  <TableCell className="w-[50px]! text-center align-middle">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="secondary"
                          className="mx-auto flex size-7"
                          size="icon"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Ellipsis className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDocumentDetails(doc);
                          }}
                        >
                          <Eye className="size-4" />
                          Ver detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDocumentPreview(doc);
                          }}
                        >
                          <File className="size-4" />
                          Ver documento
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem
                  className="gap-2"
                  onClick={() => {
                    onOpenDocumentDetails(doc);
                  }}
                >
                  <Eye className="size-4" />
                  Ver detalles
                </ContextMenuItem>
                <ContextMenuItem
                  className="gap-2"
                  onClick={() => {
                    onOpenDocumentPreview(doc);
                  }}
                >
                  <File className="size-4" />
                  Ver documento
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          );
        })}
      </TableBody>
    </Table>
  );
};
