import { findEventById, deleteEventById } from '../data/delete.repository';
import { AppError } from '../../../../../utils';
import { RequestWorkspace } from '../../../../../types';
import { HttpStatusCodes, CALENDAR_MESSAGES } from '../../../../../constants';

export async function deleteService(id: string, workspace: RequestWorkspace) {
  const existing = await findEventById(id, workspace.id);

  if (!existing) {
    throw new AppError(
      CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const deleted = await deleteEventById(id, workspace.id);

  if (deleted.count === 0) {
    throw new AppError(
      CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }
}