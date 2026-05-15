import { CaseSummaryListItem } from '../../../../../../types';
import { findCaseSummaryByWorkspace } from '../data/get_list.repository';

export async function getListService(
  case_id: string,
  workspace_id: string,
): Promise<CaseSummaryListItem[]> {
  return findCaseSummaryByWorkspace(case_id, workspace_id);
}
