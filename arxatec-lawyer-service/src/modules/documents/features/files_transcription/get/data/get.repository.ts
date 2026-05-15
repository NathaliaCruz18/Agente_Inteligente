import prisma from '../../../../../../config/prisma_client';

export const findTranscriptionByFileId = async (fileId: string) => {
  return prisma.files_transcription.findUnique({
    where: {
      file_id: fileId,
    },
  });
};
