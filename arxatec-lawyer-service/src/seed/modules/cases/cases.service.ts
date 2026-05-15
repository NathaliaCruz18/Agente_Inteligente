import { createCase, createFolder } from './cases.repository';
import { LAWYER_CASES } from './cases.constants';

export async function seedLawyerCases(lawyerId: string, workspaceId: string, contactId: string) {
  const cases = [];

  for (let i = 0; i < LAWYER_CASES.length; i++) {
    const caseData = LAWYER_CASES[i];

    const caseRecord = await createCase({
      ...caseData,
      created_by_user_id: lawyerId,
      workspace_id: workspaceId,
      contact_id: contactId,
    });

    const caseTitle = `${caseData.title} - ${caseRecord.reference_code}`;
    await createFolder(caseRecord.id, caseTitle, workspaceId);

    cases.push(caseRecord);
  }

  return cases;
}
