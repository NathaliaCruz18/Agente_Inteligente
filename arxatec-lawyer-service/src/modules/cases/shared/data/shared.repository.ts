import prisma from '../../../../config/prisma_client';

export async function resolveCaseId(idOrCode: string, workspaceId: string): Promise<string | null> {
  const found = await prisma.cases.findFirst({
    where: {
      workspace_id: workspaceId,
      ...(idOrCode.length === 36
        ? { OR: [{ id: idOrCode }, { reference_code: idOrCode }] }
        : { reference_code: idOrCode }),
    },
    select: { id: true },
  });

  return found?.id || null;
}
