export type ContactListRow = {
    id: string;
    full_name: string;
    phone: string | null;
    dni: string | null;
    email: string | null;
    profile_image: string | null;
    tags: {
        id: string;
        name: string;
        color: string | null;
    }[];
};
