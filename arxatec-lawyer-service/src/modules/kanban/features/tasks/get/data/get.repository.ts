import prisma from '../../../../../../config/prisma_client';

export async function findTaskById(taskId: string, workspaceId: string) {
  return await prisma.tasks.findFirst({
    where: {
      id: taskId,
      column: {
        space: { workspace_id: workspaceId },
      },
    },
    select: {
      id: true,
      title: true,
      description: true,
      position: true,
      priority: true,
      due_date: true,
      start_date: true,
      created_at: true,
      updated_at: true,
      parent_id: true,
      parent: {
        select: {
          title: true,
        },
      },
      _count: { select: { children: true } },
      column: {
        select: {
          id: true,
          position: true,
        },
      },
      case: { select: { id: true } },
      assigned_to: {
        select: {
          user_id: true,
          user: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              profile_image: true,
            },
          },
        },
      },
      task_folder: {
        select: {
          id: true,
          file_folders: {
            orderBy: { added_at: 'asc' },
            select: {
              added_at: true,
              file: {
                select: {
                  id: true,
                  name: true,
                  mime_type: true,
                  size: true,
                  created_at: true,
                  updated_at: true,
                  archived: true,
                  task_message_attachments: {
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      },
      tags: {
        orderBy: { added_at: 'asc' },
        select: {
          added_at: true,
          tag: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
        },
      },
      children: {
        orderBy: { position: 'asc' },
        where: {
          column: { space: { workspace_id: workspaceId } },
        },
        select: {
          id: true,
          title: true,
          description: true,
          position: true,
          priority: true,
          due_date: true,
          start_date: true,
          created_at: true,
          updated_at: true,
          parent_id: true,
          case: { select: { id: true } },
          assigned_to: {
            select: {
              user_id: true,
              user: {
                select: {
                  id: true,
                  first_name: true,
                  last_name: true,
                  profile_image: true,
                },
              },
            },
          },
          _count: { select: { children: true } },
          tags: {
            orderBy: { added_at: 'asc' },
            select: {
              added_at: true,
              tag: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

export function findTimezoneByUserId(userId: string) {
  return prisma.preferences.findUnique({
    where: { user_id: userId },
    select: { timezone: true },
  });
}
