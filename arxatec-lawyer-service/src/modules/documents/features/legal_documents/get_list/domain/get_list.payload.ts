import type { PaginationMeta } from '../../../../../../types';
import type { GetListSchemaType } from './get_list.schema';

export type GetListQuery = GetListSchemaType;

export interface LegalDocumentListItem {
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
    user_id: string | null;
    created_at: string;
    updated_at: string;
}

export interface GetListResponse {
    data: {
        items: LegalDocumentListItem[];
    };
    pagination: PaginationMeta;
}