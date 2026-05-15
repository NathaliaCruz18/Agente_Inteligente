import {
  CASES_NOTES_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findNoteById, updateNote } from '../data/update.repository';
import { UpdateRequest } from '../domain/update.payload';

export const updateService = async (
  id: string,
  request: UpdateRequest,
  workspace_id: string,
): Promise<void> => {
  const foundNote = await findNoteById(id, workspace_id);
  if (!foundNote)
    throw new AppError(CASES_NOTES_MESSAGES.NOTE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  await updateNote(request, id);
};
