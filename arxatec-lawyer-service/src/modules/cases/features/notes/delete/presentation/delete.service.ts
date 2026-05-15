import { AppError } from '../../../../../../utils';
import {
  CASES_NOTES_MESSAGES,
  HttpStatusCodes,
} from '../../../../../../constants';
import { deleteNoteById, findNoteById } from '../data/delete.repository';

export const deleteService = async (id: string, workspace_id: string) => {
  const foundNote = await findNoteById(id, workspace_id);
  if (!foundNote)
    throw new AppError(CASES_NOTES_MESSAGES.NOTE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  await deleteNoteById(id);
};
