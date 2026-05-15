import type { CreatePayload } from '../domain/create.payload';
import {
  CASE_CATEGORY_LABEL,
  CASE_STATUS_LABEL,
  CASE_URGENCY_LABEL,
} from '../../../../../../types/case';
import { USER_GENDER_LABEL } from '../../../../../../types/user';

type LawyerUser = {
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone?: string | null;
  user_details?: {
    gender?: string | null;
    specialty?: string | null;
    experience?: number | null;
    biography?: string | null;
    linkedin?: string | null;
    address?: string | null;
  } | null;
} | null;

/** Fila de `cases` con `include: { contact: true }` (p. ej. `getClientByCase`). */
type CaseClient = {
  contact: {
    full_name: string;
    email: string | null;
    phone: string | null;
    dni: string | null;
  } | null;
};

type Task = {
  title: string;
  description?: string | null;
};

type Note = {
  title?: string | null;
  content: string;
};

type Event = {
  title: string;
  description?: string | null;
  start_date: Date;
  end_date: Date;
  location?: string | null;
};

type CaseDetail = {
  title: string;
  description: string;
  urgency: string;
  category: string;
  status: string;
  reference_code: string;
  created_at: Date;
} | null;

export type AssistantQueryPayload = {
  question: string;
  conversation_id: string;
  case_id?: string;
  workspace_id: string;
  lawyer: {
    full_name: string;
    email: string;
    phone: string;
    gender: string | null;
    speciality: string | null;
    experience: number | null;
    biography: string | null;
    linkedin: string | null;
    address: string | null;
  };
  client?: {
    full_name: string;
    email: string;
    phone: string;
    dni: string;
  };
  notes?: Array<{ title: string | null; content: string }>;
  tasks?: Array<{ title: string; description: string | null }>;
  events?: Array<{
    title: string;
    description: string | null;
    start_date: Date;
    end_date: Date;
    location: string | null;
  }>;
  case_detail?: {
    title: string;
    description: string;
    urgency: string;
    category: string;
    status: string;
    reference_code: string;
    created_at: Date;
  };
};

function translateEnumValue(
  value: string | null | undefined,
  dictionary: Record<string, string>,
): string | null {
  if (!value) return null;
  return dictionary[value] ?? value;
}

function buildLawyer(user: LawyerUser): AssistantQueryPayload['lawyer'] {
  return {
    full_name: [user?.first_name, user?.last_name].filter(Boolean).join(' ') || '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    gender: translateEnumValue(user?.user_details?.gender ?? null, USER_GENDER_LABEL),
    speciality: user?.user_details?.specialty ?? null,
    experience: user?.user_details?.experience ?? null,
    biography: user?.user_details?.biography ?? null,
    linkedin: user?.user_details?.linkedin ?? null,
    address: user?.user_details?.address ?? null,
  };
}

/** Contexto del cliente del caso para el asistente; alineado con `Client` en schemas.py */
function buildClient(caseRow: CaseClient | null | undefined): AssistantQueryPayload['client'] | undefined {
  const contact = caseRow?.contact;
  if (!contact) {
    return undefined;
  }
  return {
    full_name: contact.full_name.trim(),
    email: contact.email ?? '',
    phone: contact.phone ?? '',
    dni: contact.dni ?? '',
  };
}

function buildCaseDetail(caseDetail: CaseDetail): AssistantQueryPayload['case_detail'] | undefined {
  if (!caseDetail) return undefined;

  return {
    title: caseDetail.title,
    description: caseDetail.description,
    urgency: translateEnumValue(caseDetail.urgency, CASE_URGENCY_LABEL) ?? '',
    category: translateEnumValue(caseDetail.category, CASE_CATEGORY_LABEL) ?? '',
    status: translateEnumValue(caseDetail.status, CASE_STATUS_LABEL) ?? '',
    reference_code: caseDetail.reference_code,
    created_at: caseDetail.created_at,
  };
}

export function buildAssistantQueryPayload(params: {
  data: Pick<CreatePayload, 'content' | 'conversation_id'>;
  workspaceId: string;
  user: LawyerUser;
  caseData?: {
    caseId: string;
    clientByCase: CaseClient | null;
    tasks: Task[];
    notes: Note[];
    events: Event[];
    caseDetail: CaseDetail;
  };
}): AssistantQueryPayload {
  const query: AssistantQueryPayload = {
    question: params.data.content,
    conversation_id: params.data.conversation_id,
    workspace_id: params.workspaceId,
    lawyer: buildLawyer(params.user),
  };

  if (!params.caseData) {
    return query;
  }

  query.case_id = params.caseData.caseId;
  const clientContext = buildClient(params.caseData.clientByCase);
  if (clientContext) {
    query.client = clientContext;
  }
  query.notes = params.caseData.notes.map((note) => ({
    title: note.title ?? null,
    content: note.content,
  }));
  query.tasks = params.caseData.tasks.map((task) => ({
    title: task.title,
    description: task.description ?? null,
  }));
  query.events = params.caseData.events.map((event) => ({
    title: event.title,
    description: event.description ?? null,
    start_date: event.start_date,
    end_date: event.end_date,
    location: event.location ?? null,
  }));

  const mappedCaseDetail = buildCaseDetail(params.caseData.caseDetail);
  if (mappedCaseDetail) {
    query.case_detail = mappedCaseDetail;
  }

  return query;
}
