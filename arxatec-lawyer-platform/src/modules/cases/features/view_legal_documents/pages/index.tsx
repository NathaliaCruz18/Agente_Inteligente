import { useEffect } from "react";
import { DirectoryLegalDocuments } from "../components";
import { useTitle } from "@/hooks";

export default function ViewLegalLibraryPage() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Biblioteca jurídica - Arxatec");
  }, []);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <DirectoryLegalDocuments />
    </div>
  );
}
