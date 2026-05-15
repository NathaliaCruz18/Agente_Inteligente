import prisma from '../../../../../config/prisma_client';
import type { Prisma } from '../../../../../generated/client';
import {
  buildFileProcessingNotificationDescription,
  FILE_PROCESSING_FALLBACK_MESSAGES,
  FILE_PROCESSING_NOTIFICATION_TITLES,
} from '../../../../../constants/messages/infrastructure/queues';
import { FILE_PROCESSING_STATUSES, FILE_SOURCES } from '../../constants';
import type { FileProcessingStatus, FileSource } from '../../constants';
import type { ProcessingMetadata, FileProcessingNotificationMetadata } from '../../types';

const buildNotificationTitle = (status: FileProcessingStatus): string => {
  return FILE_PROCESSING_NOTIFICATION_TITLES[status];
};

const buildNotificationDescription = (status: FileProcessingStatus, fileName: string): string => {
  return buildFileProcessingNotificationDescription(status, fileName);
};

const buildNotificationMetadata = (
  base: FileProcessingNotificationMetadata,
): Prisma.InputJsonValue => {
  return base as unknown as Prisma.InputJsonValue;
};

const extractObjectMetadata = (metadata: unknown): Record<string, unknown> => {
  if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
    return metadata as Record<string, unknown>;
  }

  return {};
};

export async function updateFileProcessing(
  fileId: string,
  status: FileProcessingStatus,
  metadata: ProcessingMetadata,
) {
  return prisma.files.update({
    where: { id: fileId },
    data: {
      processing_status: status,
      processing_metadata: metadata as unknown as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      processing_status: true,
      processing_metadata: true,
      updated_at: true,
    },
  });
}

interface CreateFileProcessingNotificationParams {
  userId: string;
  workspaceId: string;
  fileId: string;
  fileName: string;
  source?: FileSource;
}

export async function createFileProcessingNotification({
  userId,
  workspaceId,
  fileId,
  fileName,
  source = FILE_SOURCES.LOCAL,
}: CreateFileProcessingNotificationParams): Promise<string> {
  const createdAt = new Date().toISOString();
  const initialStatus: FileProcessingStatus = FILE_PROCESSING_STATUSES.QUEUED;

  const notificationMetadata: FileProcessingNotificationMetadata = {
    file_id: fileId,
    file_name: fileName,
    workspace_id: workspaceId,
    status: initialStatus,
    updated_at: createdAt,
    source,
  };

  const notification = await prisma.notifications.create({
    data: {
      title: buildNotificationTitle(initialStatus),
      description: buildNotificationDescription(initialStatus, fileName),
      type: 'file_processing',
      receiver_id: userId,
      workspace_id: workspaceId,
      metadata: buildNotificationMetadata(notificationMetadata),
    },
    select: {
      id: true,
    },
  });

  return notification.id;
}

interface UpdateFileProcessingNotificationParams {
  notificationId: string;
  status: FileProcessingStatus;
  fileName?: string;
  metadataPatch?: Record<string, unknown>;
}

export async function updateFileProcessingNotification({
  notificationId,
  status,
  fileName,
  metadataPatch = {},
}: UpdateFileProcessingNotificationParams) {
  const existingNotification = await prisma.notifications.findUnique({
    where: { id: notificationId },
    select: {
      metadata: true,
    },
  });

  if (!existingNotification) {
    return null;
  }

  const existingMetadata = extractObjectMetadata(existingNotification.metadata);
  const resolvedFileName =
    fileName ||
    (typeof existingMetadata.file_name === 'string'
      ? existingMetadata.file_name
      : FILE_PROCESSING_FALLBACK_MESSAGES.DEFAULT_FILE_NAME);

  const nextMetadata: Record<string, unknown> = {
    ...existingMetadata,
    ...metadataPatch,
    status,
    updated_at: new Date().toISOString(),
  };

  return prisma.notifications.update({
    where: { id: notificationId },
    data: {
      title: buildNotificationTitle(status),
      description: buildNotificationDescription(status, resolvedFileName),
      metadata: nextMetadata as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      title: true,
      description: true,
      metadata: true,
      updated_at: true,
    },
  });
}
