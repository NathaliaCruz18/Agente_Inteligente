export interface ContactTag {
  id: string;
  name: string;
  color: string | null;
}

export interface Contact {
  id: string;
  profile_image: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  dni: string | null;
  created_at: Date;
  archived: boolean;
  /** Present en respuestas del API cuando aplica (p. ej. borrador). */
  is_draft?: boolean;
  tags?: ContactTag[];
}

export interface ContactResume {
  id: string;
  profile_image: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  created_at: Date;
}

export const ContactCustomFieldTypes = {
  TEXT: "text",
  NUMBER: "number",
  DATE: "date",
  CHECKBOX: "checkbox",
} as const;

export type ContactCustomFieldType =
  (typeof ContactCustomFieldTypes)[keyof typeof ContactCustomFieldTypes];

export interface ContactCustomFieldItem {
  id: string;
  type: ContactCustomFieldType;
  title: string;
  description: string | null;
  value: string | null;
  created_at: string;
}
