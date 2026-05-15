import prisma from '../../../config/prisma_client';
import { logger } from '../../../config/logger';
import { mapWorkspaceRoleToPrisma } from '../../../infrastructure/mappers/workspaces';
import { WORKSPACE_ROLES } from '../../../types';
import { LAWYER_USER } from './lawyer.constants';

function ownedWorkspaceTaskWhere(workspaceIds: string[]) {
  return {
    column: { space: { workspace_id: { in: workspaceIds } } },
  };
}

/**
 * Elimina el usuario principal de seed (Dr. Carlos / LAWYER_USER) y los workspaces que posee.
 * Por cada workspace en propiedad, en orden:
 * 1. Miembros del workspace
 * 2. Tareas (mensajes, adjuntos, etiquetas, jerarquía, columnas, tags, espacios Kanban)
 * 3. Documentos/archivos del workspace (enlaces, desvincular casos, borrar files)
 * 4. Workspace completo (cascada del resto: casos, finanzas, carpetas, etc.)
 * 5. Usuario Carlos
 */
export async function clearMainLawyerSeedScope(): Promise<void> {
  const user = await prisma.users.findUnique({
    where: { email: LAWYER_USER.email },
    select: { id: true },
  });

  if (!user) {
    logger.info(`Main lawyer (${LAWYER_USER.email}) not found; skipping scoped clear.`);
    return;
  }

  const ownerRole = mapWorkspaceRoleToPrisma(WORKSPACE_ROLES.OWNER);
  const ownedMemberships = await prisma.workspace_member.findMany({
    where: { user_id: user.id, role: ownerRole },
    select: { workspace_id: true },
  });
  const ownedWorkspaceIds = [...new Set(ownedMemberships.map((m) => m.workspace_id))];

  await prisma.$transaction(async (tx) => {
    if (ownedWorkspaceIds.length === 0) {
      await tx.users.delete({ where: { id: user.id } });
      return;
    }

    const wids = ownedWorkspaceIds;
    const taskWhere = ownedWorkspaceTaskWhere(wids);

    // 1. Todos los miembros del workspace (incluido Carlos vía fila en workspace_member)
    await tx.workspace_member.deleteMany({
      where: { workspace_id: { in: wids } },
    });

    // 2. Tareas y Kanban del workspace
    await tx.task_messages.deleteMany({
      where: { task: taskWhere },
    });
    await tx.task_tag_links.deleteMany({
      where: { tag: { space: { workspace_id: { in: wids } } } },
    });
    await tx.task_tag_links.deleteMany({
      where: { task: taskWhere },
    });

    const maxTaskPasses = 500;
    for (let pass = 0; pass < maxTaskPasses; pass++) {
      const { count } = await tx.tasks.deleteMany({
        where: {
          ...taskWhere,
          children: { none: {} },
        },
      });
      if (count === 0) {
        break;
      }
    }

    await tx.task_columns.deleteMany({
      where: { space: { workspace_id: { in: wids } } },
    });
    await tx.task_tags.deleteMany({
      where: { space: { workspace_id: { in: wids } } },
    });
    await tx.spaces.deleteMany({
      where: { workspace_id: { in: wids } },
    });

    // 3. Documentos / archivos del workspace
    await tx.assistant_message_files.deleteMany({
      where: { file: { workspace_id: { in: wids } } },
    });
    await tx.file_folders.deleteMany({
      where: {
        OR: [{ file: { workspace_id: { in: wids } } }, { folder: { workspace_id: { in: wids } } }],
      },
    });

    await tx.files.updateMany({
      where: { workspace_id: { in: wids } },
      data: { cases_id: null },
    });
    await tx.files.deleteMany({
      where: { workspace_id: { in: wids } },
    });

    // Desvincular carpetas de casos del mismo workspace (evita bloqueos al borrar el workspace)
    await tx.folders.updateMany({
      where: { workspace_id: { in: wids } },
      data: { cases_id: null },
    });

    // 4. Workspace entero (casos, finanzas, calendario, clientes, suscripción, asistente, etc.)
    await tx.workspaces.deleteMany({
      where: { id: { in: wids } },
    });

    await tx.users.delete({ where: { id: user.id } });
  });

  logger.info(
    `Cleared main lawyer scope (${LAWYER_USER.email}): ${ownedWorkspaceIds.length} workspace(s) removed end-to-end, user deleted.`,
  );
}
