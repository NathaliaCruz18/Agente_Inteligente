import {
  CASES_SHARED_MESSAGES,
  CASES_SUMMARY_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { AppError } from '../../../../../../utils';
import {
  createCaseSummary,
  findCaseById,
} from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';
import { buildSummaryPayload } from '../utils';

type AssistantSummaryResponse = {
  summary: string;
};

export async function createService(
  request: CreateRequest,
  workspace_id: string,
  user_id: string,
): Promise<string> {
  const foundCase = await findCaseById(request.case_id, workspace_id);
  if (!foundCase)
    throw new AppError(CASES_SHARED_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  const summary = await getSummaryFromAssistant(request.case_id, workspace_id, user_id);

  const createdSummary = await createCaseSummary({
    case_id: request.case_id,
    workspace_id,
    summary,
  });

  return createdSummary.id;
}

async function getSummaryFromAssistant(
  case_id: string,
  workspace_id: string,
  user_id: string,
): Promise<string> {
  try {
    const payload = await buildSummaryPayload(case_id, workspace_id, user_id);
    const { data } = await axiosAssistantInstance.post<AssistantSummaryResponse>(
      '/assistant/summary',
      payload,
    );

    if (!data?.summary || typeof data.summary !== 'string') {
      throw new Error('Invalid summary payload');
    }

    return data.summary.trim();
  } catch {
    throw new AppError(
      CASES_SUMMARY_MESSAGES.SUMMARY_GENERATION_ERROR,
      HttpStatusCodes.BAD_GATEWAY.code,
    );
  }
}
