import { axiosInstance } from "@/interceptors";
import type { Note } from "@/types";
import type { Response } from "@/types";
import type { CreateNoteRequest, UpdateNoteRequest } from "../types";

export const getNote = async (
  workspace_id: string,
  id: string
): Promise<Note> => {
  const { data } = await axiosInstance.get<Response<Note>>(
    `/${workspace_id}/cases/notes/note/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener la nota");
  }
  return data.data;
};

export const createNote = async (
  workspace_id: string,
  id: string,
  note: CreateNoteRequest
): Promise<void> => {
  await axiosInstance.post(`/${workspace_id}/cases/notes/${id}`, note);
};

export const updateNote = async (
  workspace_id: string,
  id: string,
  note: UpdateNoteRequest
): Promise<void> => {
  await axiosInstance.put(`/${workspace_id}/cases/notes/${id}`, note);
};

export const getNotes = async (
  workspace_id: string,
  id: string
): Promise<Note[]> => {
  const { data } = await axiosInstance.get<Response<Note[]>>(
    `/${workspace_id}/cases/notes/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener las notas del caso");
  }
  return data.data;
};

export const deleteNote = async (
  workspace_id: string,
  id: string
): Promise<void> => {
  await axiosInstance.delete(`/${workspace_id}/cases/notes/${id}`);
};
