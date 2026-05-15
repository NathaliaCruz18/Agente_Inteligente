import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';
import { deleteColumnById, findColumnById } from '../data/delete.repository';
import { DeleteRequest } from '../domain/delete.payload';

export async function deleteService(request: DeleteRequest, workspace_id: string) {
  const column = await findColumnById(request.id, workspace_id);
  if (!column)
    throw new AppError(KANBAN_COLUMNS_MESSAGES.COLUMN_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  const result = await deleteColumnById(column.space_id, column.id);

  if (result.count === 0)
    throw new AppError(KANBAN_COLUMNS_MESSAGES.COLUMN_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
}
