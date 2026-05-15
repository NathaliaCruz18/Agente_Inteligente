import {
  createMultipleSpaces,
  getSpacesByWorkspaceId,
  createMultipleTaskColumns,
  getColumnsBySpaceId,
  createMultipleTasks,
} from './kanban.repository';
import {
  KANBAN_SPACES,
  KANBAN_COLUMNS,
  CASOS_ACTIVOS_TASKS,
  REUNIONES_TASKS,
  DOCUMENTOS_TASKS,
  INVESTIGACION_TASKS,
  PERSONAL_TASKS,
} from './kanban.constants';
import { CreateTaskInput } from './kanban.types';

// Map space names to their respective task arrays
const SPACE_TASKS_MAP: Record<string, typeof CASOS_ACTIVOS_TASKS> = {
  'Casos Activos': CASOS_ACTIVOS_TASKS,
  Reuniones: REUNIONES_TASKS,
  Documentos: DOCUMENTOS_TASKS,
  Investigación: INVESTIGACION_TASKS,
  Personal: PERSONAL_TASKS,
};

export async function seedKanbanData(workspaceId: string) {
  // Create 5 spaces
  await createMultipleSpaces(
    KANBAN_SPACES.map((space) => ({
      ...space,
      workspace_id: workspaceId,
    })),
  );

  // Get the created spaces
  const spaces = await getSpacesByWorkspaceId(workspaceId);

  // For each space, create columns and tasks
  for (const space of spaces) {
    // Create columns for this space
    await createMultipleTaskColumns(
      KANBAN_COLUMNS.map((column) => ({
        ...column,
        space_id: space.id,
      })),
    );

    // Get the created columns for this space
    const columns = await getColumnsBySpaceId(space.id);

    // Get tasks specific to this space
    const spaceTasks = SPACE_TASKS_MAP[space.name] || CASOS_ACTIVOS_TASKS;

    // Create tasks for each column
    const tasks: CreateTaskInput[] = [];

    for (const column of columns) {
      // Create multiple tasks for each column based on space-specific tasks
      const tasksForColumn = spaceTasks.map((task, taskIndex) => ({
        ...task,
        title: `${task.title} ${taskIndex + 1}`,
        position: taskIndex,
        column_id: column.id,
      }));

      tasks.push(...tasksForColumn);
    }

    await createMultipleTasks(tasks);
  }
}
