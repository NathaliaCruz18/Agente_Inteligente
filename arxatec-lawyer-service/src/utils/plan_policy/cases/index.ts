import { AppError } from '../../../utils';
import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';

interface AssertCasesLimitInput {
  currentCases: number;
  casesLimit: number;
}

export function assertCasesLimit({ currentCases, casesLimit }: AssertCasesLimitInput): void {
  if (casesLimit < 0) return;

  if (currentCases >= casesLimit) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.CASES_LIMIT_REACHED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }
}
