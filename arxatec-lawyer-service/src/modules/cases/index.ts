import { Router } from 'express';
import {
  archiveManageRouter,
  createManageRouter,
  deleteManageRouter,
  getListManageRouter,
  getManageRouter,
  updateManageRouter,
  updateStatusManageRouter,
} from './features/manage';
import {
  createNoteRouter,
  deleteNoteRouter,
  getListNoteRouter,
  getNoteRouter,
  updateNoteRouter,
} from './features/notes';
import {
  getEntityRouter,
  detectSyncRouter,
  getListEntitiesRouter,
  createEntityRouter,
  updateEntitiesRouter,
  deleteCaseEntityRouter,
} from './features/entity';

import {
  createTimelineRouter,
  getTimelineRouter,
  deleteTimelineRouter,
  updateTimelineRouter,
  getListTimelineRouter,
  detectSyncTimelineRouter,
} from './features/timeline';

import { takeExploreRouter } from './features/explore';
import { createSummaryRouter, getListSummaryRouter, getSummaryRouter } from './features/summary';

export const casesRouter = Router();

// Notes
casesRouter.use('/:workspace_id/cases/notes', deleteNoteRouter);
casesRouter.use('/:workspace_id/cases/notes', getListNoteRouter);
casesRouter.use('/:workspace_id/cases/notes', getNoteRouter);
casesRouter.use('/:workspace_id/cases/notes', updateNoteRouter);
casesRouter.use('/:workspace_id/cases/notes', createNoteRouter);

// Manage
casesRouter.use('/:workspace_id/cases/manage', archiveManageRouter);
casesRouter.use('/:workspace_id/cases/manage', createManageRouter);
casesRouter.use('/:workspace_id/cases/manage', deleteManageRouter);
casesRouter.use('/:workspace_id/cases/manage', getListManageRouter);
casesRouter.use('/:workspace_id/cases/manage', updateManageRouter);
casesRouter.use('/:workspace_id/cases/manage', getManageRouter);
casesRouter.use('/:workspace_id/cases/manage', updateStatusManageRouter);

// Entity
casesRouter.use('/:workspace_id/cases/entities', createEntityRouter);
casesRouter.use('/:workspace_id/cases/entities', getListEntitiesRouter);
casesRouter.use('/:workspace_id/cases/entities', getEntityRouter);
casesRouter.use('/:workspace_id/cases/entities', updateEntitiesRouter);
casesRouter.use('/:workspace_id/cases/entities', deleteCaseEntityRouter);
casesRouter.use('/cases/entities', detectSyncRouter);

// Timeline
casesRouter.use('/:workspace_id/cases/timeline', createTimelineRouter);
casesRouter.use('/:workspace_id/cases/timeline', getListTimelineRouter);
casesRouter.use('/:workspace_id/cases/timeline', getTimelineRouter);
casesRouter.use('/:workspace_id/cases/timeline', updateTimelineRouter);
casesRouter.use('/:workspace_id/cases/timeline', deleteTimelineRouter);
casesRouter.use('/cases/timeline', detectSyncTimelineRouter);

// Explore
casesRouter.use('/:workspace_id/cases/explore', takeExploreRouter);

// Summary
casesRouter.use('/:workspace_id/cases/summary', getListSummaryRouter);
casesRouter.use('/:workspace_id/cases/summary', getSummaryRouter);
casesRouter.use('/:workspace_id/cases/summary', createSummaryRouter);
