import { TableCases } from "@/components/shared";
import { useCaseParams } from "@/modules/cases/hooks";
import { useTitle } from "@/hooks";
import { useEffect } from "react";

export default function ViewCasesPage() {
  const { changeTitle } = useTitle();
  const { archivedCasesOnly } = useCaseParams();

  useEffect(() => {
    changeTitle(
      archivedCasesOnly
        ? "Expedientes archivados - Arxatec"
        : "Expedientes - Arxatec"
    );
  }, [changeTitle, archivedCasesOnly]);

  return <TableCases />;
}
