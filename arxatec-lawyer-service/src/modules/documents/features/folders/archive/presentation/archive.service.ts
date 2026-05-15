import { ArchiveFolderRequest } from '../domain/archive.payload';
import { archiveFolderRecursive } from '../data/archive.repository';

export async function archiveService(request: ArchiveFolderRequest, workspaceId: string) {
  const folder = await archiveFolderRecursive(request.id, workspaceId);
  return folder;
}
