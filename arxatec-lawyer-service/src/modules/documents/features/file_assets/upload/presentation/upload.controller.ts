import type { Request, Response, NextFunction } from 'express';

import { APP_URL } from '../../../../../../config';
import { HttpStatusCodes } from '../../../../../../constants';
import { AppError, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { uploadFileAssetService } from './upload.service';

export const uploadFileAssetController = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const { file_id: fileId, workspace_id: workspacePublicId } = req.params;
        const file = req.file;

        if (!file) {
            throw new AppError('File not provided', HttpStatusCodes.BAD_REQUEST.code);
        }

        if (!fileId || Array.isArray(fileId)) {
            throw new AppError('Invalid file id', HttpStatusCodes.BAD_REQUEST.code);
        }

        if (!workspacePublicId || Array.isArray(workspacePublicId)) {
            throw new AppError('Invalid workspace id', HttpStatusCodes.BAD_REQUEST.code);
        }

        const workspace = await getWorkspaceAccess(req);

        const asset = await uploadFileAssetService(workspace.id, fileId, file);

        const proxyUrl = `${APP_URL}/api/v1/${workspacePublicId}/documents/${fileId}/assets/${asset.id}`;

        return res.status(HttpStatusCodes.CREATED.code).json(
            buildHttpResponse(
                HttpStatusCodes.CREATED.code,
                'File asset uploaded successfully',
                req.path,
                {
                    ...asset,
                    url: proxyUrl,
                },
            ),
        );
    } catch (error) {
        next(error);
    }
};