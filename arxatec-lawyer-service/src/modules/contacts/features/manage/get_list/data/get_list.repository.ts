import prisma from '../../../../../../config/prisma_client';
import type { ContactListRow } from '../domain/get_list.type'

export function contactTagExistsInWorkspace(workspaceId: string, tagId: string) {
  return prisma.contact_tags.findFirst({
    where: { id: tagId, workspace_id: workspaceId },
    select: { id: true },
  });
}

export function countByWorkspace(
  workspaceId: string,
  search?: string,
  tagId?: string,
  archivedOnly?: boolean,
) {
  return prisma.contacts.count({
    where: {
      workspace_id: workspaceId,
      archived: archivedOnly === true,
      is_draft: false,
      full_name: { not: null },
      ...(tagId
        ? {
          tags: {
            some: { id: tagId },
          },
        }
        : {}),
      ...(search
        ? {
          OR: [
            { full_name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
            { dni: { contains: search, mode: 'insensitive' } },
          ],
        }
        : {}),
    },
  });
}

export async function findManyByWorkspace(
  workspaceId: string,
  skip: number,
  take?: number,
  search?: string,
  tagId?: string,
  archivedOnly?: boolean,
): Promise<ContactListRow[]> {
  const rows = await prisma.contacts.findMany({
    where: {
      workspace_id: workspaceId,
      archived: archivedOnly === true,
      is_draft: false,
      full_name: { not: null },
      ...(tagId
        ? {
          tags: {
            some: { id: tagId },
          },
        }
        : {}),
      ...(search
        ? {
          OR: [
            { full_name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
            { dni: { contains: search, mode: 'insensitive' } },
          ],
        }
        : {}),
    },
    orderBy: { created_at: 'desc' },
    skip,
    take,
    select: {
      id: true,
      full_name: true,
      phone: true,
      dni: true,
      email: true,
      profile_image: true,
      tags: {
        select: { id: true, name: true, color: true },
        orderBy: { name: 'asc' },
      },
    },
  });

  return rows.flatMap((row): ContactListRow[] => {
    if (row.full_name === null) return [];

    return [
      {
        id: row.id,
        full_name: row.full_name,
        phone: row.phone,
        dni: row.dni,
        email: row.email,
        profile_image: row.profile_image,
        tags: row.tags.map((tag) => ({
          id: tag.id,
          name: tag.name,
          color: tag.color,
        })),
      },
    ];
  });
}

