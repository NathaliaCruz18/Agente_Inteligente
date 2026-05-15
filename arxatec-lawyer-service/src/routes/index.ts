import { Router } from 'express';
import {
  authRouter,
  userRouter,
  notificationRouter,
  calendarRouter,
  contactsRouter,
  casesRouter,
  kanbanRouter,
  documentsRouter,
  financesRouter,
  assistantRouter,
  workspacesRouter,
  planRouter,
  stripeRouter,
  mercadopagoRouter,
} from '../modules';

const router = Router();
const API_VERSION = '/api/v1';

router.use(`${API_VERSION}`, authRouter);
router.use(`${API_VERSION}`, userRouter);
router.use(`${API_VERSION}`, notificationRouter);
router.use(`${API_VERSION}`, calendarRouter);
router.use(`${API_VERSION}`, contactsRouter);
router.use(`${API_VERSION}`, casesRouter);
router.use(`${API_VERSION}`, kanbanRouter);
router.use(`${API_VERSION}`, documentsRouter);
router.use(`${API_VERSION}`, financesRouter);
router.use(`${API_VERSION}`, assistantRouter);
router.use(`${API_VERSION}`, workspacesRouter);
router.use(`${API_VERSION}`, planRouter);
router.use(`${API_VERSION}`, stripeRouter);
router.use(`${API_VERSION}`, mercadopagoRouter);

export default router;
