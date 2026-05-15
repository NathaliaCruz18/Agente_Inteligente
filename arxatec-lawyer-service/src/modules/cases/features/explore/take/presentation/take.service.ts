import axios from 'axios';
import { AppError } from '../../../../../../utils';
import { CASES_EXPLORE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AuthUser, CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { ExternalCaseData } from '../domain/take.types';
import {
  findExternalClientByServiceId,
  createExternalClient,
  createCase,
  createFolder,
  createFile,
  createFileFolder,
} from '../data/take.repository';
import crypto from 'crypto';
import { axiosClientInstance } from '../../../../../../interceptors';

export async function takeService(caseId: string, user: AuthUser, workspaceId: string) {
  // 1. Consume external API to get the case data
  let externalCaseData: ExternalCaseData;
  try {
    const response = await axiosClientInstance.patch<ExternalCaseData>(
      `/cases/public/${caseId}/take`,
      {
        lawyer_id: user.id,
      },
    );
    externalCaseData = response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new AppError(
          CASES_EXPLORE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR,
          HttpStatusCodes.NOT_FOUND.code,
        );
      }
      throw new AppError(
        'Error al obtener el caso del servicio público',
        HttpStatusCodes.BAD_GATEWAY.code,
      );
    }
    throw new AppError(
      'Error inesperado al obtener el caso',
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  // 2. Search or create contactusing the client.id of the public service
  let externalClient = await findExternalClientByServiceId(externalCaseData.client.id, workspaceId);

  if (!externalClient) {
    const fullName = `${externalCaseData.client.first_name} ${externalCaseData.client.last_name}`;
    externalClient = await createExternalClient({
      full_name: fullName,
      phone: externalCaseData.client.phone?.trim() || null,
      dni: externalCaseData.client.dni?.trim() || null,
      email: externalCaseData.client.email?.trim() || null,
      workspace_id: workspaceId,
      client_service_id: externalCaseData.client.id,
    });
  }

  // 3. Create case
  const referenceCode = crypto.randomUUID();
  const caseCreated = await createCase({
    title: externalCaseData.case.title,
    description: externalCaseData.case.description,
    category: CASE_CATEGORY.CIVIL,
    urgency: CASE_URGENCY.MEDIUM,
    status: CASE_STATUS.IN_PROGRESS,
    reference_code: referenceCode,
    user_id: user.id,
    workspace_id: workspaceId,
    contact_id: externalClient.id,
  });

  // 4. Create folder for the case
  const caseTitle = `${externalCaseData.case.title} - ${referenceCode} - ${caseCreated.id}`;
  const folder = await createFolder(workspaceId, caseCreated.id, caseTitle);

  // 5. Create files and file_folders
  for (const fileData of externalCaseData.files) {
    const file = await createFile({
      name: fileData.name,
      workspaceId,
      key: fileData.key,
      caseId: caseCreated.id,
      mime_type: fileData.mime_type,
      size: fileData.size,
    });

    await createFileFolder(file.id, folder.id);
  }

  return caseCreated.id;
}
