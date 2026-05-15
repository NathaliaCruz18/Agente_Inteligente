export interface ContactTag {
  id: string;
  name: string;
  color: string | null;
}

export interface Contact {
  id: string;
  full_name: string | null;
  phone: string | null;
  dni: string | null;
  email: string | null;
  profile_image: string | null;
  tags: ContactTag[];
}

export const CONTACT_CUSTOM_FIELD_TYPE = {
  text: 'text',
  number: 'number',
  date: 'date',
  checkbox: 'checkbox',
  checklist: 'checklist',
} as const;

export type ContactCustomFieldType =
  (typeof CONTACT_CUSTOM_FIELD_TYPE)[keyof typeof CONTACT_CUSTOM_FIELD_TYPE];

export type CustomField = {
  type: ContactCustomFieldType;
  title: string;
  description?: string;
  value?: string | null;
};

export interface ContactDetail extends Contact {
  created_at: Date;
  archived: boolean;
  is_draft: boolean;
  custom_fields: {
    id: string;
    type: ContactCustomFieldType;
    title: string;
    description?: string | null;
    value: string | null;
    created_at: Date;
  }[];
}
