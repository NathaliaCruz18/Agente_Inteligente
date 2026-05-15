import {
  toPrismaCaseCategory,
  toPrismaCaseStatus,
  toPrismaCaseUrgency,
} from '../../../../../../infrastructure/mappers';

export type CaseUpdateData = {
    title?: string;
    description?: string;
    category?: ReturnType<typeof toPrismaCaseCategory>;
    urgency?: ReturnType<typeof toPrismaCaseUrgency>;
    status?: ReturnType<typeof toPrismaCaseStatus>;
    reference_code?: string;
    contact?: { connect: { id: string } } | { disconnect: true };
};
