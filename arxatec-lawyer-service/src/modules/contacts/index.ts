import { Router } from 'express';
import {
  createContactRouter,
  createDraftContactRouter,
  deleteDraftContactRouter,
  updateContactRouter,
  archiveContactRouter,
  restoreContactRouter,
  deleteContactRouter,
  getListContactRouter,
  getContactRouter,
} from './features/manage';

import {
  createCustomFieldRouter,
  updateCustomFieldRouter,
  deleteCustomFieldRouter,
  getListCustomFieldRouter,
} from './features/custom_field';

import {
  getListContactTagsRouter,
  createContactTagRouter,
  updateContactTagRouter,
  deleteContactTagRouter,
} from './features/tags';

export const contactsRouter = Router();

// contacts
contactsRouter.use('/:workspace_id/contacts', createContactRouter);
contactsRouter.use('/:workspace_id/contacts', createDraftContactRouter);
contactsRouter.use('/:workspace_id/contacts', deleteDraftContactRouter);
contactsRouter.use('/:workspace_id/contacts', updateContactRouter);
contactsRouter.use('/:workspace_id/contacts', archiveContactRouter);
contactsRouter.use('/:workspace_id/contacts', restoreContactRouter);
contactsRouter.use('/:workspace_id/contacts', deleteContactRouter);
contactsRouter.use('/:workspace_id/contacts', getListContactRouter);

// contact tags (antes de GET /:id para que "tags" no se interprete como id)
contactsRouter.use('/:workspace_id/contacts', getListContactTagsRouter);
contactsRouter.use('/:workspace_id/contacts', createContactTagRouter);
contactsRouter.use('/:workspace_id/contacts', updateContactTagRouter);
contactsRouter.use('/:workspace_id/contacts', deleteContactTagRouter);

contactsRouter.use('/:workspace_id/contacts', getContactRouter);

// custom fields
contactsRouter.use('/:workspace_id/contacts', createCustomFieldRouter);
contactsRouter.use('/:workspace_id/contacts', updateCustomFieldRouter);
contactsRouter.use('/:workspace_id/contacts', deleteCustomFieldRouter);
contactsRouter.use('/:workspace_id/contacts', getListCustomFieldRouter);
