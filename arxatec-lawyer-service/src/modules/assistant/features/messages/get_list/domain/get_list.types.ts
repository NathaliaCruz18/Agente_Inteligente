export type AssistantMessageFileItem = {
    id: string;
    file_id: string;
    added_at: Date;
    file: {
        id: string;
        name: string;
        key: string;
        mime_type: string | null;
        size: number | null;
    };
};

export type AssistantMessageReferenceItem = {
    id: string;
    message_id: string;
    sort_order: number;
    file_key: string | null;
    title_reference: string | null;
    created_at: Date;
};

export type AssistantMessageWithFiles = {
    id: string;
    conversation_id: string;
    role: string;
    content: string;
    created_at: Date;
    message_files?: AssistantMessageFileItem[];
    message_references?: AssistantMessageReferenceItem[];
};