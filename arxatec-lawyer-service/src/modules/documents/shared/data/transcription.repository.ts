import prisma from '../../../../config/prisma_client';

export const findTranscriptionByFileId = async (fileId: string) => {
  return prisma.files_transcription.findUnique({
    where: {
      file_id: fileId,
    },
  });
};

export const saveTranscription = async (fileId: string, content: string) => {
  return prisma.files_transcription.upsert({
    where: {
      file_id: fileId,
    },
    create: {
      file_id: fileId,
      content,
    },
    update: {
      content,
    },
  });
};
