import { findTagsByWorkspace } from '../data/get_list.repository';
import type { GetListTagsResponse } from '../domain/get_list.payload';

export async function getListTagsService(workspaceId: string): Promise<GetListTagsResponse> {
  const rows = await findTagsByWorkspace(workspaceId);
  return {
    tags: rows.map((t) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      created_at: t.created_at,
      updated_at: t.updated_at,
    })),
  };
}
