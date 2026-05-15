import prisma from '../config/prisma_client';
import { logger } from '../config/logger';
import {
  seedLawyerCases,
  seedContacts,
  seedCalendarEvents,
  seedMainLawyer,
  seedExtraLawyers,
  seedKanbanData,
  seedAllFinances,
  seedPlans,
  clearMainLawyerSeedScope,
} from './modules';
import { seedWorkspace } from './modules/workspaces/workspaces.service';
import { ENVIRONMENT } from '../config';
import { NODE_ENV } from '../types';

/**
 * Deletes all seed-related records.
 * Full database wipe for development; use only before a complete dev re-seed.
 */
export async function clearSeedData() {
  logger.warn('Clearing development seed data...');
  await prisma.tasks.deleteMany();
  await prisma.task_columns.deleteMany();
  await prisma.spaces.deleteMany();
  await prisma.finance_income.deleteMany();
  await prisma.finance_expense.deleteMany();
  await prisma.files.deleteMany();
  await prisma.file_folders.deleteMany();
  await prisma.cases.deleteMany();
  await prisma.calendar_events.deleteMany();
  await prisma.contacts.deleteMany();
  await prisma.notifications.deleteMany();
  await prisma.preferences.deleteMany();
  await prisma.locations.deleteMany();
  await prisma.workspace_member.deleteMany();
  await prisma.workspace_invitations.deleteMany();
  await prisma.workspaces.deleteMany();
  await prisma.user_details.deleteMany();
  await prisma.users.deleteMany();
  await prisma.folders.deleteMany();
  await prisma.plan_prices.deleteMany();
  await prisma.plans.deleteMany();
  logger.info('Development seed data cleared successfully.');
}

/**
 * Seeds the minimum required data for both production and development.
 * This step must remain idempotent.
 */
async function seedCoreSetup() {
  logger.info('Seeding core setup...');
  await seedPlans();
  const mainLawyer = await seedMainLawyer();

  if (!mainLawyer.user_details) {
    throw new Error('Main lawyer exists but user details are missing.');
  }

  const workspace = await seedWorkspace(mainLawyer.user_details.user_id);
  logger.info(`Workspace created: ${workspace.name}`);
  const contacts = await seedContacts(workspace.id);
  logger.info(`Contacts created: ${contacts.length}`);

  const contactId = contacts[0].id;

  const cases = await seedLawyerCases(mainLawyer.user_details.user_id, workspace.id, contactId);
  logger.info(`Cases created: ${cases.length}`);

  await seedCalendarEvents(mainLawyer.user_details.user_id, workspace.id);
  logger.info('Calendar events created');

  await seedKanbanData(workspace.id);
  logger.info('Kanban data created');

  await seedAllFinances(mainLawyer.user_details.user_id, workspace.id, cases[0]?.id);
  logger.info('Finances created');
}

export async function seedDevelopment() {
  try {
    logger.info('--- START DEVELOPMENT SEED ---');
    await clearSeedData();
    await seedCoreSetup();
    await seedExtraLawyers();
    logger.info('--- END DEVELOPMENT SEED ---');
  } catch (error: unknown) {
    logger.error(error, 'Error during development seed');
    throw error;
  }
}

/**
 * Production seed flow:
 * - elimina solo al abogado principal de seed (LAWYER_USER) y workspaces donde es owner
 * - vuelve a ejecutar el core (planes, usuario, workspace, kanban, finanzas, …)
 */
export async function seedProduction() {
  try {
    logger.info('--- START PRODUCTION SEED ---');
    await clearMainLawyerSeedScope();
    await seedCoreSetup();
    logger.info('--- END PRODUCTION SEED ---');
  } catch (error: unknown) {
    logger.error(error, 'Error during production seed');
    throw error;
  }
}

/**
 * Selects the correct seed flow based on runtime environment.
 */
async function runSeedByEnvironment() {
  if (ENVIRONMENT === NODE_ENV.PRODUCTION) {
    await seedProduction();
    return;
  }

  await seedDevelopment();
}

void runSeedByEnvironment();
