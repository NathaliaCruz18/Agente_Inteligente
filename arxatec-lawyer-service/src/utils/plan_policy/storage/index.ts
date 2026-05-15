import { HttpStatusCodes, PLANS_MIDDLEWARE_MESSAGES } from '../../../constants';
import { AppError } from '../../../utils';

interface AssertStorageLimitInput {
  currentStorageBytes: bigint;
  incomingBytes: bigint;
  storageLimitBytes: bigint;
}

export function assertStorageLimit({
  currentStorageBytes,
  incomingBytes,
  storageLimitBytes,
}: AssertStorageLimitInput): void {
  if (storageLimitBytes < BigInt(0)) return;

  const projectedStorage = currentStorageBytes + incomingBytes;

  if (projectedStorage > storageLimitBytes) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.STORAGE_LIMIT_REACHED_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }
}
