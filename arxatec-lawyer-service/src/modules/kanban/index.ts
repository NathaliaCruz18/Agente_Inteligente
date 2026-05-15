import { Router } from 'express';
import {
  createColumnRouter,
  updateColumnRouter,
  deleteColumnRouter,
  getColumnRouter,
} from './features/columns';

import {
  createSpaceRouter,
  updateSpaceRouter,
  deleteSpaceRouter,
  getListSpaceRouter,
  getSpaceRouter,
} from './features/spaces';

import {
  createDraftTaskRouter,
  createTaskRouter,
  getTaskRouter,
  deleteTaskRouter,
  moveTaskRouter,
  updateTaskRouter,
  getListTaskRouter,
} from './features/tasks';

import {
  createTaskMessageRouter,
  getTaskMessagesRouter,
  deleteTaskMessageRouter,
  updateTaskMessageRouter,
} from './features/task_messages';

import { uploadTaskFileRouter, deleteTaskFileRouter } from './features/task_files';

import {
  createTaskTagRouter,
  getTaskTagRouter,
  deleteTaskTagRouter,
  updateTaskTagRouter,
  getListTaskTagRouter,
} from './features/tasks_tag';

import { createTaskTimeLogRouter, getTaskTimeLogsRouter } from './features/task_time_logs';

export const kanbanRouter = Router();

// Columns
kanbanRouter.use('/:workspace_id/kanban/columns', createColumnRouter);
kanbanRouter.use('/:workspace_id/kanban/columns', getColumnRouter);
kanbanRouter.use('/:workspace_id/kanban/columns', updateColumnRouter);
kanbanRouter.use('/:workspace_id/kanban/columns', deleteColumnRouter);

// Tasks
kanbanRouter.use('/:workspace_id/kanban/tasks', createDraftTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', createTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', getTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', getListTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', updateTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', moveTaskRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', deleteTaskRouter);

// Task Tags
kanbanRouter.use('/:workspace_id/kanban/tasks/tags', createTaskTagRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/tags', getListTaskTagRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/tags', getTaskTagRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/tags', updateTaskTagRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/tags', deleteTaskTagRouter);

// Spaces
kanbanRouter.use('/:workspace_id/kanban/spaces', createSpaceRouter);
kanbanRouter.use('/:workspace_id/kanban/spaces', getSpaceRouter);
kanbanRouter.use('/:workspace_id/kanban/spaces', getListSpaceRouter);
kanbanRouter.use('/:workspace_id/kanban/spaces', updateSpaceRouter);
kanbanRouter.use('/:workspace_id/kanban/spaces', deleteSpaceRouter);

// Task Messages
kanbanRouter.use('/:workspace_id/kanban/tasks', createTaskMessageRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', getTaskMessagesRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/messages', deleteTaskMessageRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks/messages', updateTaskMessageRouter);

// Task Files
kanbanRouter.use('/:workspace_id/kanban/tasks', uploadTaskFileRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', deleteTaskFileRouter);

// Task Time Logs
kanbanRouter.use('/:workspace_id/kanban/tasks', createTaskTimeLogRouter);
kanbanRouter.use('/:workspace_id/kanban/tasks', getTaskTimeLogsRouter);
