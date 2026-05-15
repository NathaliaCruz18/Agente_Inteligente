import type { Express } from 'express';

import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../../../../constants';
import { uploadFile } from '../../../../../../infrastructure/aws';
import { AppError } from '../../../../../../utils';
import { assertStorageLimit } from '../../../../../../utils/plan_policy';
import {
    createFileAsset,
    findWorkspaceFileById,
    getWorkspaceStorage,
    incrementWorkspaceStorage,
} from '../data/upload.repository';

export const uploadFileAssetService = async (
    workspaceId: string,
    fileId: string,
    file: Express.Multer.File,
) => {
    const parentFile = await findWorkspaceFileById(fileId, workspaceId);

    if (!parentFile) {
        throw new AppError(
            'El archivo principal no existe o no pertenece al workspace.',
            HttpStatusCodes.NOT_FOUND.code,
        );
    }

    const workspaceStorage = await getWorkspaceStorage(workspaceId);

    if (!workspaceStorage?.subscription?.plan) {
        throw new AppError(
            PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
            HttpStatusCodes.FORBIDDEN.code,
        );
    }

    assertStorageLimit({
        currentStorageBytes: BigInt(workspaceStorage.storage_used),
        incomingBytes: BigInt(file.size),
        storageLimitBytes: BigInt(workspaceStorage.subscription.plan.storage_limit),
    });

    const pathPrefix = `${workspaceId}/assets/${fileId}`;
    const { key, url } = await uploadFile(file, pathPrefix);

    const asset = await createFileAsset(
        fileId,
        workspaceId,
        url,
        key,
        file.originalname,
        file.size,
        file.mimetype,
    );

    await incrementWorkspaceStorage(workspaceId, file.size);

    return asset;
};