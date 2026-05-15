import type { ContactTag } from '../../../../../../types';

export interface ContactTagListItem extends ContactTag {
  created_at: Date;
  updated_at: Date;
}

export interface GetListTagsResponse {
  tags: ContactTagListItem[];
}
