import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createContactDraft,
  getContact,
} from "@/modules/contacts/features/view_contacts/services";
import { CREATE_CONTACT_DRAFT_QUERY_KEY } from "../constants";

export function useCreateContactDraft(
  isOpen: boolean,
  workspaceId: string | undefined
) {
  const [draftSessionKey, setDraftSessionKey] = useState(0);
  const prevOpenRef = useRef(false);
  const draftContactIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setDraftSessionKey((k) => k + 1);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  const {
    data: draftData,
    isPending: isPendingDraft,
    isError: isErrorDraft,
  } = useQuery({
    queryKey: [CREATE_CONTACT_DRAFT_QUERY_KEY, workspaceId, draftSessionKey],
    queryFn: () => createContactDraft(workspaceId!),
    enabled: Boolean(isOpen && workspaceId && draftSessionKey > 0),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const draftContactId = draftData?.contact_id;

  const { data: contactDetail } = useQuery({
    queryKey: ["contact", workspaceId, draftContactId],
    queryFn: () => getContact(workspaceId!, draftContactId!),
    enabled: Boolean(isOpen && workspaceId && draftContactId),
  });

  useEffect(() => {
    if (draftData?.contact_id) {
      draftContactIdRef.current = draftData.contact_id;
    }
  }, [draftData?.contact_id]);

  return {
    draftData,
    isPendingDraft,
    isErrorDraft,
    contactDetail,
    draftContactIdRef,
    draftContactId,
  };
}
