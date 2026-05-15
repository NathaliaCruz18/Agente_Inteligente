import {
  CASE_CATEGORY_LABEL,
  CASE_STATUS_LABEL,
  CASE_URGENCY_LABEL,
} from '../../../../../../types/case';
import {
  getCaseWithClient,
  getEventsByCase,
  getNotesByCase,
  getTasksByCase,
  getUserDetails,
} from '../data/create.repository';
import { USER_GENDER_LABEL } from '../../../../../../types';
import { formatDate } from '../../../../../../utils';

export type AssistantSummaryPayload = {
  workspace_id: string;
  case_id: string;
  lawyer?: {
    full_name: string;
    email: string | null;
    phone: string | null;
    gender: string | null;
    speciality: string | null;
    experience: number | null;
    biography: string | null;
    linkedin: string | null;
    address: string | null;
  };
  client?: {
    full_name: string;
    dni: string | null;
    email: string | null;
    phone: string | null;
  };
  case_detail?: {
    title: string;
    description: string | null;
    urgency: string | null;
    category: string | null;
    status: string | null;
    reference_code: string | null;
    created_at: string | null;
  };
  tasks?: Array<{ title: string; description: string | null }>;
  notes?: Array<{ title: string | null; content: string }>;
  events?: Array<{
    title: string;
    description: string | null;
    start_date: string | null;
    end_date: string | null;
    location: string | null;
  }>;
};

function translateEnumValue(
  value: string | null | undefined,
  dictionary: Record<string, string>,
): string | null {
  if (!value) return null;
  return dictionary[value] ?? value;
}

export async function buildSummaryPayload(
  case_id: string,
  workspace_id: string,
  user_id: string,
): Promise<AssistantSummaryPayload> {
  const [user, caseDetail, tasks, notes, events] = await Promise.all([
    getUserDetails(user_id),
    getCaseWithClient(case_id, workspace_id),
    getTasksByCase(case_id),
    getNotesByCase(case_id),
    getEventsByCase(case_id, workspace_id),
  ]);

  const payload: AssistantSummaryPayload = {
    case_id,
    workspace_id,
    tasks: tasks.map((task) => ({
      title: task.title ?? '',
      description: task.description,
    })),
    notes: notes.map((note) => ({
      title: note.title,
      content: note.content,
    })),
    events: events.map((event) => ({
      title: event.title,
      description: event.description,
      start_date: formatDate(event.start_date),
      end_date: formatDate(event.end_date),
      location: event.location,
    })),
  };

  if (user) {
    payload.lawyer = {
      full_name: [user.first_name, user.last_name].filter(Boolean).join(' ') || '',
      email: user.email,
      phone: user.phone,
      gender: translateEnumValue(user.user_details?.gender ?? null, USER_GENDER_LABEL),
      speciality: user.user_details?.specialty ?? null,
      experience: user.user_details?.experience ?? null,
      biography: user.user_details?.biography ?? null,
      linkedin: user.user_details?.linkedin ?? null,
      address: user.user_details?.address ?? null,
    };
  }

  if (caseDetail) {
    payload.case_detail = {
      title: caseDetail.title,
      description: caseDetail.description,
      urgency: translateEnumValue(caseDetail.urgency, CASE_URGENCY_LABEL),
      category: translateEnumValue(caseDetail.category, CASE_CATEGORY_LABEL),
      status: translateEnumValue(caseDetail.status, CASE_STATUS_LABEL),
      reference_code: caseDetail.reference_code,
      created_at: formatDate(caseDetail.created_at),
    };

    payload.client = {
      full_name: caseDetail.contact?.full_name || '',
      dni: caseDetail.contact?.dni ?? null,
      email: caseDetail.contact?.email ?? null,
      phone: caseDetail.contact?.phone ?? null,
    };
  }

  return payload;
}
