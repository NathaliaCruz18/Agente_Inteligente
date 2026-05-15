import { createLawyerUser } from './lawyer.repository';
import { LAWYER_USER, EXTRA_LAWYERS } from './lawyer.constants';
import { logger } from '../../../config/logger';
export { clearMainLawyerSeedScope } from './lawyer.cleanup';

/**
 * Crea o verifica al abogado principal del sistema (Configuración Esencial).
 */
export async function seedMainLawyer() {
  const mainLawyer = await createLawyerUser(LAWYER_USER);
  logger.info(`Main lawyer verified: ${mainLawyer.email}`);
  return mainLawyer;
}

/**
 * Crea abogados adicionales solo para fines de desarrollo.
 */
export async function seedExtraLawyers() {
  logger.info(`Seeding ${EXTRA_LAWYERS.length} extra lawyers for development...`);
  const promises = EXTRA_LAWYERS.map((lawyerData) =>
    createLawyerUser(lawyerData).catch((error) => {
      logger.error(error, `Failed to create extra lawyer ${lawyerData.email}`);
    }),
  );

  await Promise.all(promises);
  logger.info('Extra lawyers seeded successfully');
}

/**
 * Mantiene compatibilidad si algún otro módulo lo usa, pero se prefiere usar las funciones específicas.
 */
export async function seedAllLawyers() {
  const lawyer = await seedMainLawyer();
  await seedExtraLawyers();
  return { lawyer };
}
