import { useContext } from "react";
import { CaseDocumentsContext } from "../context";

export { useCaseDocumentsSelection } from "./use_case_documents_selection";

export const useCaseDocumentsContext = () => {
  const context = useContext(CaseDocumentsContext);
  if (!context) {
    throw new Error(
      "useCaseDocumentsContext should be used within CaseDocumentsProvider"
    );
  }
  return context;
};
