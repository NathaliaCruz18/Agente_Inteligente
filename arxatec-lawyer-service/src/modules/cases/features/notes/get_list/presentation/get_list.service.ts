import { Note } from '../../../../../../types';
import { findNotesById } from '../data/get_list.repository';

export const getListService = async (id: string, workspace_id: string): Promise<Note[]> => {
  const foundNotes = await findNotesById(id, workspace_id);
  if (!foundNotes || foundNotes.length === 0) return [];

  const notes = foundNotes.map((note) => ({
    id: note.id,
    title: note.title,
    content: note.content,
    created_at: note.created_at,
  }));

  return notes;
};
