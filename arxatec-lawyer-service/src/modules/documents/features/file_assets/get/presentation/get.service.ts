import { getSignedUrl } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';
import { findAssetByIdOnly, findFileByIdOnly } from '../data/get.repository';

export const getFileAssetUrlAndRedirectService = async (assetId: string) => {
  let asset: { key: string } | null = await findAssetByIdOnly(assetId);

  if (!asset) {
    asset = await findFileByIdOnly(assetId);
  }

  if (!asset) {
    throw new AppError('Asset not found', HttpStatusCodes.NOT_FOUND.code);
  }

  const signedUrl = await getSignedUrl(asset.key);
  return signedUrl;
};
