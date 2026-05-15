import prisma from '../../../../../../config/prisma_client';
import type { CreateTaskMessageRepositoryInput } from '../domain/create.type';

export async function createTaskMessage(data: CreateTaskMessageRepositoryInput) {
  return await prisma.task_messages.create({
    data: {
      task_id: data.task_id,
      user_id: data.user_id,
      content: data.content,
      attachments:
        data.file_ids && data.file_ids.length > 0
          ? {
              createMany: {
                data: data.file_ids.map((file_id) => ({ file_id })),
              },
            }
          : undefined,
    },
    include: {
      sender: {
        include: {
          user: {
            select: {
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
      attachments: {
        select: {
          file: {
            select: {
              id: true,
              name: true,
              mime_type: true,
              size: true,
            },
          },
        },
      },
    },
  });
}

export async function checkTaskExists(taskId: string, workspaceId: string): Promise<boolean> {
  const task = await prisma.tasks.findFirst({
    where: {
      id: taskId,
      column: {
        space: {
          workspace_id: workspaceId,
        },
      },
    },
    select: { id: true },
  });

  return !!task;
}
