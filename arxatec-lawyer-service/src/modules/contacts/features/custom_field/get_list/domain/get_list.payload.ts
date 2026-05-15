import type { ContactDetail } from '../../../../../../types';

export type CustomFieldListItem = ContactDetail['custom_fields'][number];

export type GetListCustomFieldsResponse = {
  custom_fields: CustomFieldListItem[];
};
