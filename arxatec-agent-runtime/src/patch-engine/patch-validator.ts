import { LegalPatchBundleSchema, type LegalPatchBundle } from '../contracts';

export function validatePatchBundle(bundle: unknown): LegalPatchBundle {
  return LegalPatchBundleSchema.parse(bundle);
}
