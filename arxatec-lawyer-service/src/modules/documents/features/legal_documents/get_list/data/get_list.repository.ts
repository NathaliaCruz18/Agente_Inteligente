import { axiosAssistantInstance } from '../../../../../../interceptors';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, DOCUMENTS_FOLDERS_MESSAGES } from '../../../../../../constants';
import type { LegalDocumentListItem } from '../domain/get_list.payload';

// Definimos la estructura exacta que viene de Python (FastAPI + build_http_response)
export interface PythonAssistantResponse {
  data: {
    items: LegalDocumentListItem[];
  };
  meta: {
    total: number;
    total_pages: number;
    page: number;
    limit: number;
    has_next_page: boolean;
    has_prev_page: boolean;
  };
}

export async function fetchLegalDocumentsFromAssistant(
  queryParams: Record<string, unknown>,
): Promise<PythonAssistantResponse> {
  try {
    const response = await axiosAssistantInstance.get('/legal-documents/', {
      params: queryParams
    });

    // En tu Python, build_http_response mete todo en response.data.data
    // Por tanto, response.data es el cuerpo del HTTP, y .data es donde vive el contenido
    return response.data;
  } catch (error: unknown) {
    // Tipado seguro para errores de Axios
    const axiosError = error as { response?: { status: number } };
    const status = axiosError.response?.status || HttpStatusCodes.INTERNAL_SERVER_ERROR.code;
    throw new AppError(DOCUMENTS_FOLDERS_MESSAGES.FETCH_ERROR, status);
  }
}