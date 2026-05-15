import { HttpStatusCodes } from '../../../../../../constants';
import { deleteFile } from '../../../../../../infrastructure/aws';
import { AppError } from '../../../../../../utils';
import {
  deleteFileAssetById,
  findFileAssetById,
  incrementWorkspaceStorage,
} from '../data/delete.repository';

export const deleteFileVersionService = async (
  assetId: string,
  workspaceId: string,
): Promise<void> => {
  const asset = await findFileAssetById(assetId, workspaceId);

  if (!asset) {
    throw new AppError(
      'La versión del archivo no existe o no pertenece al workspace.',
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  await deleteFile(asset.key);
  await deleteFileAssetById(asset.id);

  const assetSize = asset.size ?? 0;

  if (assetSize > 0) {
    await incrementWorkspaceStorage(workspaceId, -assetSize);
  }
};