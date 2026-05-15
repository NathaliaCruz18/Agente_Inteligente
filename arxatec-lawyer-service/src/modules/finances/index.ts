import { Router } from 'express';
import {
  createExpenseRouter,
  createDraftExpenseRouter,
  deleteExpenseRouter,
  getExpenseRouter,
  updateExpenseRouter,
} from './features/expense';
import {
  createIncomeRouter,
  createDraftIncomeRouter,
  deleteIncomeRouter,
  getIncomeRouter,
  updateIncomeRouter,
} from './features/income';
import { getListSummaryRouter, getStatsSummaryRouter } from './features/summary';
import { uploadExpenseFileRouter, deleteExpenseFileRouter } from './features/expense_files';
import { uploadIncomeFileRouter, deleteIncomeFileRouter } from './features/income_files';

export const financesRouter = Router();

financesRouter.use('/:workspace_id/finances/expense', createExpenseRouter);
financesRouter.use('/:workspace_id/finances/expense', createDraftExpenseRouter);
financesRouter.use('/:workspace_id/finances/expense', updateExpenseRouter);
financesRouter.use('/:workspace_id/finances/expense', deleteExpenseRouter);
financesRouter.use('/:workspace_id/finances/expense', getExpenseRouter);
financesRouter.use('/:workspace_id/finances/expense', uploadExpenseFileRouter);
financesRouter.use('/:workspace_id/finances/expense', deleteExpenseFileRouter);

financesRouter.use('/:workspace_id/finances/income', createIncomeRouter);
financesRouter.use('/:workspace_id/finances/income', createDraftIncomeRouter);
financesRouter.use('/:workspace_id/finances/income', updateIncomeRouter);
financesRouter.use('/:workspace_id/finances/income', deleteIncomeRouter);
financesRouter.use('/:workspace_id/finances/income', getIncomeRouter);
financesRouter.use('/:workspace_id/finances/income', uploadIncomeFileRouter);
financesRouter.use('/:workspace_id/finances/income', deleteIncomeFileRouter);

financesRouter.use('/:workspace_id/finances/', getListSummaryRouter);
financesRouter.use('/:workspace_id/finances/', getStatsSummaryRouter);
