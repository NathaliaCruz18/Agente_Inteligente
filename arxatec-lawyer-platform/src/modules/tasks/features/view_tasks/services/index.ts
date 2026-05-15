import { axiosInstance } from "@/interceptors";
import type { Column, Response, Space, TaskTagColor } from "@/types";
import type { CreateTaskType, UpdateTaskType } from "../types";
import type { Task as TaskDetail, TaskTag } from "@/types";

export type CreateTaskDraftPayload = {
  task_id: string;
  folder_id: string;
  task: TaskDetail;
};
export type GetAttachmentUrlResponse = { url: string };

export type { TaskTag };

export const getColumns = async (
  workspaceId: string,
  spaceId: string,
  withTask?: string,
) => {
  const url = new URLSearchParams();
  if (withTask) {
    url.append("with_task", withTask);
  }

  const { data } = await axiosInstance.get<Response<Column[]>>(
    `/${workspaceId}/kanban/columns/${spaceId}?${url.toString()}`,
  );
  if (!data.data) throw new Error("No se encontraron columnas.");

  return data.data;
};

export const getSpace = async (workspaceId: string, spaceId: string) => {
  const { data } = await axiosInstance.get<Response<Space>>(
    `/${workspaceId}/kanban/spaces/${spaceId}`,
  );
  if (!data.data) throw new Error("No se encontró el espacio.");

  return data.data;
};

export const createColumn = async (
  workspaceId: string,
  spaceId: string,
  title: string,
) => {
  await axiosInstance.post(`/${workspaceId}/kanban/columns/${spaceId}`, {
    title,
  });
};

export const updateColumn = async (
  workspaceId: string,
  columnId: string,
  title: string,
  position?: number,
) => {
  await axiosInstance.patch(`/${workspaceId}/kanban/columns/${columnId}`, {
    title,
    position,
  });
};

export const deleteColumn = async (workspaceId: string, columnId: string) => {
  await axiosInstance.delete(`/${workspaceId}/kanban/columns/${columnId}`);
};

export const createTask = async (
  workspaceId: string,
  columnId: string,
  title: string,
) => {
  await axiosInstance.post(`/${workspaceId}/kanban/tasks`, {
    column_id: columnId,
    title,
  });
};

export const createTaskDetailed = async (
  workspaceId: string,
  request: CreateTaskType,
): Promise<string> => {
  const { data } = await axiosInstance.post<Response<string>>(
    `/${workspaceId}/kanban/tasks`,
    request,
  );

  if (!data.data) throw new Error("No se recibió el ID de la tarea creada.");

  return data.data;
};

export const updateTaskDetailed = async (
  workspaceId: string,
  request: UpdateTaskType,
  id: string,
) => {
  await axiosInstance.patch(`/${workspaceId}/kanban/tasks/${id}`, request);
};

export const moveTask = async (
  workspaceId: string,
  taskId: string,
  toColumnId: string,
  position: number,
) => {
  await axiosInstance.patch(`/${workspaceId}/kanban/tasks/${taskId}/move`, {
    column_id: toColumnId,
    position,
  });
};

export const deleteTask = async (workspaceId: string, taskId: string) => {
  await axiosInstance.delete(`/${workspaceId}/kanban/tasks/${taskId}`);
};

export const updateTitleTask = async (
  workspaceId: string,
  taskId: string,
  title?: string,
) => {
  await axiosInstance.patch(`/${workspaceId}/kanban/tasks/${taskId}`, {
    title,
  });
};

export const getTask = async (workspaceId: string, taskId: string) => {
  const { data } = await axiosInstance.get<Response<TaskDetail>>(
    `/${workspaceId}/kanban/tasks/${taskId}`,
  );
  if (!data.data) throw new Error("No se encontró la tarea.");
  return data.data;
};

export const uploadTaskAttachment = async (
  workspaceId: string,
  taskId: string,
  file: File,
) => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await axiosInstance.post<Response<{ id: string }>>(
    `/${workspaceId}/kanban/tasks/${taskId}/attachments/upload`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );

  return data.data;
};

export const deleteTaskAttachment = async (
  workspaceId: string,
  taskId: string,
  fileId: string,
) => {
  await axiosInstance.delete(
    `/${workspaceId}/kanban/tasks/${taskId}/attachments/${fileId}`,
  );
};

export const getTaskTags = async (workspaceId: string, spaceId: string) => {
  const { data } = await axiosInstance.get<Response<TaskTag[]>>(
    `/${workspaceId}/kanban/tasks/tags/${spaceId}`,
  );

  return data.data ?? [];
};

export const createTaskTag = async (
  workspaceId: string,
  spaceId: string,
  payload: { name: string; color?: TaskTagColor },
) => {
  await axiosInstance.post(
    `/${workspaceId}/kanban/tasks/tags/${spaceId}`,
    payload,
  );
};

export const updateTaskTag = async (
  workspaceId: string,
  spaceId: string,
  tagId: string,
  payload: { name?: string; color?: TaskTagColor },
) => {
  await axiosInstance.patch(
    `/${workspaceId}/kanban/tasks/tags/${spaceId}/${tagId}`,
    payload,
  );
};

export const deleteTaskTag = async (
  workspaceId: string,
  spaceId: string,
  tagId: string,
) => {
  await axiosInstance.delete(
    `/${workspaceId}/kanban/tasks/tags/${spaceId}/${tagId}`,
  );
};

export const createDraftTask = async (workspaceId: string, spaceId: string) => {
  const { data } = await axiosInstance.post<
    Response<{ task_id: string; folder_id: string }>
  >(`/${workspaceId}/kanban/tasks/draft`, {
    space_id: spaceId,
  });

  if (!data.data) throw new Error("No se recibió el borrador creado.");

  return data.data;
};

export const getCreateTaskDraftPayload = async (
  workspaceId: string,
  spaceId: string,
): Promise<CreateTaskDraftPayload> => {
  const draft = await createDraftTask(workspaceId, spaceId);
  const task = await getTask(workspaceId, draft.task_id);
  return { ...draft, task };
};

export type TaskTimeLog = {
  id: string;
  task_id: string;
  user_id: string;
  start_time: string;
  end_time?: string;
  duration?: number;
  description?: string;
};

export const startTaskTimer = async (
  workspaceId: string,
  taskId: string,
): Promise<TaskTimeLog> => {
  const { data } = await axiosInstance.post<Response<TaskTimeLog>>(
    `/${workspaceId}/kanban/tasks/${taskId}/time-logs/start`,
  );
  if (!data.data) throw new Error("No se pudo iniciar el cronómetro.");
  return data.data;
};

export const stopTaskTimer = async (
  workspaceId: string,
  taskId: string,
  description?: string,
): Promise<TaskTimeLog> => {
  const { data } = await axiosInstance.post<Response<TaskTimeLog>>(
    `/${workspaceId}/kanban/tasks/${taskId}/time-logs/stop`,
    { description },
  );
  if (!data.data) throw new Error("No se pudo detener el cronómetro.");
  return data.data;
};

export const createManualTimeLog = async (
  workspaceId: string,
  taskId: string,
  payload: {
    time_string?: string;
    start_time: string;
    end_time?: string;
    duration?: number;
    description?: string;
  },
): Promise<TaskTimeLog> => {
  const { data } = await axiosInstance.post<Response<TaskTimeLog>>(
    `/${workspaceId}/kanban/tasks/${taskId}/time-logs/manual`,
    payload,
  );
  if (!data.data) throw new Error("No se pudo crear el registro manual.");
  return data.data;
};

export const getTaskTimeLogs = async (
  workspaceId: string,
  taskId: string,
): Promise<TaskTimeLog[]> => {
  const { data } = await axiosInstance.get<Response<TaskTimeLog[]>>(
    `/${workspaceId}/kanban/tasks/${taskId}/time-logs`,
  );
  return data.data ?? [];
};

export const getActiveTimeLog = async (
  workspaceId: string,
): Promise<TaskTimeLog | null> => {
  const { data } = await axiosInstance.get<Response<TaskTimeLog | null>>(
    `/${workspaceId}/kanban/tasks/time-logs/active`,
  );
  return data.data ?? null;
};
