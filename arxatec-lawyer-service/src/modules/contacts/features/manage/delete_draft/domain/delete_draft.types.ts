export type DraftContactRow = {
    id: string;
};

export type ContactAttachmentFileRow = {
    file: {
        id: string;
        key: string;
        size: number | null;
    };
};