import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CaseSummary } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import { findCaseSummaryById } from '../data/get.repository';

export async function getService(
  case_id: string,
  id: string,
  workspace_id: string,
): Promise<CaseSummary> {
  const foundCaseSummary = await findCaseSummaryById(case_id, id, workspace_id);
  if (!foundCaseSummary)
    throw new AppError(CASES_SUMMARY_MESSAGES.SUMMARY_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  return foundCaseSummary;
}
