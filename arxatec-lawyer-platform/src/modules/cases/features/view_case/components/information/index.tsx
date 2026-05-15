import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { CaseStatusLabel, CaseUrgencyLabel } from "@/types";
import {
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatusColors,
  CaseUrgencyColors,
  type Case,
} from "@/types/cases";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import {
  AlertTriangleIcon,
  CalendarDaysIcon,
  Circle,
  FileTextIcon,
  Hash,
  StickyNoteIcon,
  TagIcon,
  UserIcon,
} from "lucide-react";
import { LoadingState, ErrorState } from "./components";
import { cn, getInitials } from "@/utilities";
import { marked } from "marked";
import descriptionEditorStyles from "@/styles/description-editor.module.css";

interface Props {
  isPending: boolean;
  isError: boolean;
  data?: Case;
}

export const Information: React.FC<Props> = ({ isPending, isError, data }) => {
  return (
    <AsyncBoundary
      isLoading={isPending}
      isError={isError}
      data={data}
      LoadingComponent={<LoadingState />}
      ErrorComponent={<ErrorState />}
    >
      {(caseData) => {
        const Icon = CaseCategoryIcon[caseData.category];
        return (
          <>
            <div className="flex items-center gap-2 justify-between mb-2 flex-wrap">
              <h1 className="text-base font-normal">Información general</h1>
            </div>
            <div className="min-w-0 w-full max-w-full overflow-x-hidden">
              <Table className="w-full table-fixed">
                <TableBody>
                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <Hash className="size-4 shrink-0" />
                        Código de referencia
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      {caseData.reference_code}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <FileTextIcon className="size-4 shrink-0" />
                        Título del caso
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      {caseData.title}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <TagIcon className="size-4 shrink-0" />
                        Tipo de caso
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      <Badge variant="secondary" className="min-w-[150px] py-1">
                        <span className="flex items-center gap-2">
                          <Icon className="size-3" />
                          {CaseCategoryLabel[caseData.category]}
                        </span>
                      </Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <AlertTriangleIcon className="size-4 shrink-0" />
                        Urgencia
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      <Badge
                        variant="secondary"
                        className={cn(
                          CaseUrgencyColors[caseData.urgency].background,
                          CaseUrgencyColors[caseData.urgency].foreground,
                          "min-w-[150px] py-1"
                        )}
                      >
                        {CaseUrgencyLabel[caseData.urgency]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <Circle className="size-4 shrink-0" />
                        Estado
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      <Badge
                        variant="secondary"
                        className={cn(
                          CaseStatusColors[caseData.status].background,
                          CaseStatusColors[caseData.status].foreground,
                          "min-w-[150px] py-1"
                        )}
                      >
                        {CaseStatusLabel[caseData.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <UserIcon className="size-4 shrink-0" />
                        Creador del expediente
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground flex min-w-0 items-center gap-2">
                      <Avatar className="size-6">
                        <AvatarImage
                          src={caseData.creator?.avatar ?? undefined}
                        />
                        <AvatarFallback>
                          {getInitials(caseData.creator?.full_name ?? "")}
                        </AvatarFallback>
                      </Avatar>
                      {caseData.creator?.full_name}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell className="align-middle w-[40%] min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <CalendarDaysIcon className="size-4 shrink-0" />
                        Fecha de creación
                      </span>
                    </TableCell>
                    <TableCell className="align-middle text-sm text-muted-foreground min-w-0">
                      {formatDate(
                        caseData.created_at,
                        "dd 'de' MMMM 'del' yyyy",
                        {
                          locale: es,
                        }
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="align-middle min-w-0 max-w-0"
                    >
                      <span className="text-sm font-semibold flex items-center gap-2">
                        <StickyNoteIcon className="size-4 shrink-0" />
                        Descripción del caso
                      </span>

                      <div className="mt-2 min-w-0 w-full max-w-full overflow-x-hidden whitespace-normal wrap-break-word text-sm text-muted-foreground">
                        <div
                          className={descriptionEditorStyles.editorContent}
                          dangerouslySetInnerHTML={{
                            __html: marked.parse(
                              caseData.description ?? ""
                            ) as string,
                          }}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </>
        );
      }}
    </AsyncBoundary>
  );
};
