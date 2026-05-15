import { getFileAssetsByFileId, findFileById } from '../data/get_list.repository';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';

export const getFileVersionsService = async (fileId: string, workspaceId: string) => {
  const file = await findFileById(fileId, workspaceId);

  if (!file) {
    throw new AppError('Archivo no encontrado', HttpStatusCodes.NOT_FOUND.code);
  }

  const assets = await getFileAssetsByFileId(fileId, workspaceId);

  return [
    {
      id: file.id,
      file_id: file.id,
      workspace_id: file.workspace_id,
      url: '',
      key: file.key,
      name: file.name,
      size: file.size,
      mime_type: file.mime_type,
      created_at: file.updated_at,
      updated_at: file.updated_at,
    },
    ...assets,
  ];
};
