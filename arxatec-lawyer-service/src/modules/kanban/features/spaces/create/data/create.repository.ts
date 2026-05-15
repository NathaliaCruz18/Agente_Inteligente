import prisma from '../../../../../../config/prisma_client';
import { generateSnowflakeId } from '../../../../../../utils/snowflake_id';

interface CreateSpaceInput {
  name: string;
  icon: string;
  workspace_id: string;
}

export async function createSpace(data: CreateSpaceInput) {
  return prisma.spaces.create({
    data: {
      id: generateSnowflakeId(),
      name: data.name.trim(),
      icon: data.icon.trim(),
      workspace_id: data.workspace_id,
    },
    select: {
      id: true,
    },
  });
}
