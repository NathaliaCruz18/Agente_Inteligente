import type { LawyerServicePort } from '../contracts/integration';

/** Adaptador stub — conectar a Express + Socket.IO + Prisma en Fase 2. */
export const createLawyerServiceStubAdapter = (): LawyerServicePort => ({
  async emitRunEvent() {
    /* noop */
  },
  async persistAudit() {
    /* noop */
  },
});
