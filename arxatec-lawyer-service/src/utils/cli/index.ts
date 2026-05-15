import express from 'express';
import morgan from 'morgan';
import { logger } from '../../config';

const R = '\x1b[0m';
const C = '\x1b[36m';

export const displayWelcomeMessage = (appUrl: string, docsUrl: string = `${appUrl}/api-docs`) => {
  const banner = `
  ${R}
  ╭─────────────────────────────────────────────────────────────────────────────╮
  │  ARXATEC-LAWYER-SERVICE                                                     │
  │  v0.0.1                                                                     │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Server                ${C}${appUrl}${R}                                │
  │  Docs                  ${C}${docsUrl}${R}                       │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Start server          ${C}npm run dev${R}                                          │
  │  Lint                  ${C}npm run lint${R}                                         │
  │  Build                 ${C}npm run build${R}                                        │
  │  Start                 ${C}npm run start${R}                                        │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Migrate               ${C}npm run prisma:migrate${R}                               │
  │  Prisma Studio         ${C}npm run prisma:studio${R}                                │
  │  Generate client       ${C}npm run prisma:generate${R}                              │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Press CTRL+C to stop                                                       │
  ╰─────────────────────────────────────────────────────────────────────────────╯`;
  logger.info(banner);
};
export const customMorganFormat = (
  tokens: morgan.TokenIndexer<express.Request, express.Response>,
  req: express.Request,
  res: express.Response,
) => {
  const status = Number(tokens.status(req, res));
  const method = tokens.method(req, res);
  const url = tokens.url(req, res);
  const time = tokens['response-time'](req, res);
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

  return `[${method}] ${url} - ${status} - ${time} ms | IP: ${ip}`;
};
