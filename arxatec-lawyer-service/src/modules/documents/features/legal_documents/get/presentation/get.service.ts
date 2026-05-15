import { getSignedUrl } from '../../../../../../infrastructure/aws';
import { fetchSingleLegalDocumentFromAssistant } from '../data/get.repository';
import type { GetResponse, LegalDocumentItem } from '../domain/get.payload';

export async function getService(documentId: string): Promise<GetResponse> {
  const result = await fetchSingleLegalDocumentFromAssistant(documentId);

  let fileUrl: string | null = null;

  if (result.data.s3_key) {
    try {
      fileUrl = await getSignedUrl(result.data.s3_key);
    } catch {
      fileUrl = null;
    }
  }

  const data: LegalDocumentItem = {
    ...result.data,
    file_url: fileUrl,
  };

  return { data };
}