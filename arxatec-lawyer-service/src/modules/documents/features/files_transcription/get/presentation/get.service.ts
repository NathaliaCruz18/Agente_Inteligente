import { findTranscriptionByFileId } from '../data/get.repository';

export const getService = async (fileId: string) => {
  const transcription = await findTranscriptionByFileId(fileId);

  return transcription || null;
};
