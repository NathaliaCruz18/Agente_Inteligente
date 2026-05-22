import type { LawyerServicePort } from '../contracts';

/** Adaptador in-process: lawyer-service inyecta implementaciones reales. */
export function createInProcessLawyerAdapter(impl: LawyerServicePort): LawyerServicePort {
  return impl;
}
