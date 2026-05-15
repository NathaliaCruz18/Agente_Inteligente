import { case_category, case_status, case_urgency, actor_type } from '../../../generated/client';
import { CaseCategory, CaseStatus, CaseUrgency, ActorType } from '../../../types';

export const toPrismaCaseCategory = (category: CaseCategory): case_category =>
  category as case_category;
export const fromPrismaCaseCategory = (category: case_category): CaseCategory =>
  category as CaseCategory;
export const toPrismaCaseStatus = (status: CaseStatus): case_status => status as case_status;
export const fromPrismaCaseStatus = (status: case_status): CaseStatus => status as CaseStatus;
export const toPrismaCaseUrgency = (urgency: CaseUrgency): case_urgency => urgency as case_urgency;
export const fromPrismaCaseUrgency = (urgency: case_urgency): CaseUrgency => urgency as CaseUrgency;

export const toPrismaActorType = (actorType: ActorType): actor_type => actorType as actor_type;
export const fromPrismaActorType = (actorType: actor_type): ActorType => actorType as ActorType;
