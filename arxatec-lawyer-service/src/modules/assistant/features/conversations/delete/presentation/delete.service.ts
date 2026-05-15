import axios from 'axios';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { logger } from '../../../../../../config';
import { deleteFile } from '../../../../../../infrastructure';
import {
  findConversation,
  deleteConversationRecord,
  findAssistantConversationFilesForDeletion,
  findFileAssetKeysByFileIds,
} from '../data/delete.repository';
import { axiosAssistantInstance } from '../../../../../../interceptors';

export async function deleteService(id: string, workspaceId: string) {
  const conversation = await findConversation(id, workspaceId);

  if (!conversation)
    throw new AppError(ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);

  const filesToDelete = await findAssistantConversationFilesForDeletion(
    id,
    workspaceId,
    conversation.folder_id,
  );
  const assetKeys = await findFileAssetKeysByFileIds(filesToDelete.map((f) => f.id));

  try {
    for (const file of filesToDelete) {
      if (file.key) await deleteFile(file.key);
    }
    for (const key of assetKeys) {
      await deleteFile(key);
    }
  } catch (error) {
    logger.error(
      { error, conversationId: id },
      'Error deleting assistant conversation files from S3',
    );
    throw new AppError(
      ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  try {
    await axiosAssistantInstance.delete(`/messages/batch`, {
      data: {
        conversation_id: id,
        workspace_id: workspaceId,
      },
    });
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status !== 404) {
      logger.error(
        { error, conversationId: id },
        'Error deleting assistant conversation messages from vector store',
      );
      throw new AppError(
        ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
        HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
      );
    } else if (!axios.isAxiosError(error)) {
      logger.error({ error, conversationId: id }, 'Unexpected error deleting messages');
      throw error;
    }
    logger.warn(
      { conversationId: id },
      'Conversation messages not found in vector store, skipping.',
    );
  }

  try {
    await axiosAssistantInstance.delete(`/file-messages/batch`, {
      data: {
        conversation_id: id,
        workspace_id: workspaceId,
      },
    });
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status !== 404) {
      logger.error(
        { error, conversationId: id },
        'Error deleting assistant conversation file messages from vector store',
      );
      throw new AppError(
        ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
        HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
      );
    } else if (!axios.isAxiosError(error)) {
      logger.error({ error, conversationId: id }, 'Unexpected error deleting file messages');
      throw error;
    }
    logger.warn(
      { conversationId: id },
      'Conversation file messages not found in vector store, skipping.',
    );
  }

  if (conversation.folder_id) {
    try {
      await axiosAssistantInstance.delete(`/files`, {
        data: {
          folder_id: conversation.folder_id,
          workspace_id: workspaceId,
        },
      });
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status !== 404) {
        logger.error(
          { error, conversationId: id, folderId: conversation.folder_id },
          'Error deleting assistant folder vectors',
        );
        throw new AppError(
          ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
          HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        );
      }
      if (!axios.isAxiosError(error)) {
        logger.error({ error, conversationId: id }, 'Unexpected error deleting folder vectors');
        throw error;
      }
      logger.warn(
        { conversationId: id, folderId: conversation.folder_id },
        'Assistant folder vectors not found, skipping.',
      );
    }
  }

  await deleteConversationRecord(id, workspaceId, conversation.folder_id, filesToDelete);
}
