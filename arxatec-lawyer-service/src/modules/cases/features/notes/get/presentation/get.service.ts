import { AppError } from '../../../../../../utils';
import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findNoteById } from '../data/get.repository';
import { Note } from '../../../../../../types';
import { logger } from '../../../../../../config';

export const getService = async (id: string, workspace_id: string): Promise<Note> => {
  logger.info({ workspace_id }, 'workspace_id');
  logger.info({ id }, 'id');
  const foundNote = await findNoteById(id, workspace_id);
  if (!foundNote)
    throw new AppError(CASES_NOTES_MESSAGES.NOTE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  return {
    id: foundNote.id,
    title: foundNote.title,
    content: foundNote.content,
    created_at: foundNote.created_at,
  };
};
