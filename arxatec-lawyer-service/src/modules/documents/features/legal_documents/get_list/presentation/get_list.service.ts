import { Pagination } from '../../../../../../utils';
import { fetchLegalDocumentsFromAssistant } from '../data/get_list.repository';
import type { GetListQuery, GetListResponse } from '../domain/get_list.payload';

/**
 * Servicio para obtener la lista de documentos legales.
 * Orquestra la paginación y la comunicación con el repositorio del asistente.
 */
export async function getListService(
  payload: GetListQuery,
): Promise<GetListResponse> {
  // 1. Extraemos y normalizamos los parámetros de paginación (offset/limit)
  const { page, limit } = Pagination.getPaginationParams(payload);

  // 2. Construimos el query final limpiando valores undefined
  const finalQuery = Object.fromEntries(
    Object.entries({
      ...payload,
      page,
      limit,
    }).filter(([_, v]) => v !== undefined)
  );

  // 3. Llamamos al repositorio que conecta con el microservicio de Python
  const pythonResponse = await fetchLegalDocumentsFromAssistant(finalQuery);

  /**
   * 4. Mapeo de la respuesta para que coincida exactamente con GetListResponse.
   * pythonResponse.data.items -> contiene el array de documentos.
   * pythonResponse.meta -> contiene la metadata de paginación.
   */
  return {
    data: {
      items: pythonResponse.data.items,
    },
    pagination: pythonResponse.meta,
  };
}