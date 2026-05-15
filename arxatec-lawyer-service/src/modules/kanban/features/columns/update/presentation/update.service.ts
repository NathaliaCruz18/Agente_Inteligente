import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, KANBAN_COLUMNS_MESSAGES } from '../../../../../../constants';
import { findColumnById, reorderColumns, updateColumn } from '../data/update.repository';
import { UpdateRequest } from '../domain/update.payload';

export async function updateService(id: string, request: UpdateRequest, workspace_id: string) {
  const current = await findColumnById(id, workspace_id);
  if (!current)
    throw new AppError(KANBAN_COLUMNS_MESSAGES.COLUMN_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  if (request.position !== undefined && request.position !== current.position) {
    await reorderColumns(current.space_id, current.id, current.position, request.position);
  }

  if (request.title && request.title !== current.title) {
    await updateColumn({
      id: current.id,
      space_id: current.space_id,
      title: request.title.trim(),
    });
  }
}
