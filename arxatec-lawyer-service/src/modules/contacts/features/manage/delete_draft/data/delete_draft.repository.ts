import prisma from '../../../../../../config/prisma_client';
import type { DraftContactRow, ContactAttachmentFileRow } from '../domain/delete_draft.types'


export function findDraftContact(
  id: string,
  workspace_id: string,
): Promise<DraftContactRow | null> {
  return prisma.contacts.findFirst({
    where: { id, workspace_id, is_draft: true },
    select: { id: true },
  });
}

export function findContactAttachmentFiles(
  contactId: string,
  workspaceId: string,
): Promise<ContactAttachmentFileRow[]> {
  return prisma.file_folders.findMany({
    where: {
      folder: { contact_id: contactId, workspace_id: workspaceId },
    },
    select: {
      file: { select: { id: true, key: true, size: true } },
    },
  });
}

export function deleteFileRow(fileId: string): Promise<{ id: string }> {
  return prisma.files.delete({ where: { id: fileId }, select: { id: true } });
}

export function decrementWorkspaceStorage(
  workspaceId: string,
  size: number,
): Promise<{ id: string }> {
  return prisma.workspaces.update({
    where: { id: workspaceId },
    data: { storage_used: { decrement: size } },
    select: { id: true },
  });
}

export function deleteContactById(id: string): Promise<{ id: string }> {
  return prisma.contacts.delete({ where: { id }, select: { id: true } });
}