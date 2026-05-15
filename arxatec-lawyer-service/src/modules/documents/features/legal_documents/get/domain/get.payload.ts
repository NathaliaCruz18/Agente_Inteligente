import type { GetSchemaType } from './get.schema';

export type GetParams = GetSchemaType;

export interface LegalDocumentItem {
    document_id: string;
    title: string;
    jurisdiction: string;
    legal_area: string;
    subarea: string;
    source: string;
    status: string;
    version: number;
    effective_date: string;
    language: string;
    s3_key: string | null;
    file_url: string | null;
    user_id: string | null;
    created_at: string;
    updated_at: string;
}

export interface GetResponse {
    data: LegalDocumentItem;
}