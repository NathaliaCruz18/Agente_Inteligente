import { toUserTimezoneISO } from '../../../../../../utils/date';
import { HttpStatusCodes, KANBAN_SPACES_MESSAGES } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { getSpaceById } from '../../shared/data';
import {
  findColumnsByUser,
  findColumnsByUserWithoutTasks,
  findTimezoneByUserId,
} from '../data/get.repository';
import { Column, GetRequest } from '../domain/get.payload';

export async function getService(
  space_id: string,
  request: GetRequest,
  workspace_id: string,
  userId: string,
): Promise<Column[]> {
  const [space, prefs] = await Promise.all([
    getSpaceById(space_id, workspace_id),
    findTimezoneByUserId(userId),
  ]);
  if (!space)
    throw new AppError(KANBAN_SPACES_MESSAGES.SPACE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  if (request.with_task) {
    const tz = prefs?.timezone ?? undefined;
    const columns = await findColumnsByUser(space_id, request.case_id);
    return columns.map((column) => ({
      ...column,
      tasks: column.tasks.map((task) => ({
        ...task,
        title: task.title ?? '',
        tags: task.tags.map((link) => ({
          id: link.tag.id,
          name: link.tag.name,
          color: link.tag.color,
        })),
        due_date: task.due_date ? toUserTimezoneISO(task.due_date, tz) : null,
        start_date: task.start_date ? toUserTimezoneISO(task.start_date, tz) : null,
        assigned_to: task.assigned_to
          ? {
              id: task.assigned_to.user.id,
              first_name: task.assigned_to.user.first_name,
              last_name: task.assigned_to.user.last_name,
              profile_image: task.assigned_to.user.profile_image ?? null,
            }
          : null,
      })),
    }));
  }

  return findColumnsByUserWithoutTasks(space_id);
}
