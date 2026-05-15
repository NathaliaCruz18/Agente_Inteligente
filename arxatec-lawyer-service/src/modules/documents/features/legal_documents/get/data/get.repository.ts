import axios from 'axios';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import { AppError } from '../../../../../../utils';
import {
  HttpStatusCodes,
  DOCUMENTS_FOLDERS_MESSAGES,
} from '../../../../../../constants';
import type { GetResponse } from '../domain/get.payload';

export async function fetchSingleLegalDocumentFromAssistant(
  documentId: string,
): Promise<GetResponse> {
  try {
    const response = await axiosAssistantInstance.get(`/legal-documents/${documentId}`);

    return {
      data: response.data.data,
    };
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status =
        error.response?.status || HttpStatusCodes.INTERNAL_SERVER_ERROR.code;

      if (status === HttpStatusCodes.NOT_FOUND.code) {
        throw new AppError(
          DOCUMENTS_FOLDERS_MESSAGES.DOCUMENT_NOT_FOUND_ERROR,
          status,
        );
      }

      throw new AppError(DOCUMENTS_FOLDERS_MESSAGES.FETCH_ERROR, status);
    }

    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FETCH_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }
}