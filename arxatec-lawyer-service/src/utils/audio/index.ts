import { cleanExtractedText } from '..';
import Groq from 'groq-sdk';
import { GROQ_API_KEY } from '../../config';
import { Buffer } from 'node:buffer';
import { Blob, File } from 'node:buffer';
import { WHISPER_LARGE_V3 } from '../../constants';

export const extractTextFromAudio = async (buffer: Buffer, mimeType: string): Promise<string> => {
  const groq = new Groq({ apiKey: GROQ_API_KEY });

  const uint8Array = new Uint8Array(buffer);
  const blob = new Blob([uint8Array], { type: mimeType });
  const audioFile = new File([blob], 'audio.mp3', { type: mimeType });

  const transcription = await groq.audio.transcriptions.create({
    file: audioFile,
    model: WHISPER_LARGE_V3,
    language: 'es',
    response_format: 'text',
  });

  const transcriptionText =
    typeof transcription === 'string'
      ? transcription
      : (transcription as { text: string }).text || '';

  return cleanExtractedText(transcriptionText);
};
