import http from 'http';
import { initSocket, APP_URL, PORT, initRedis } from './config';
import { displayWelcomeMessage } from './utils';
import { createApp } from './app';
import { initFileProcessingWorker } from './infrastructure';

const app = createApp();
const server = http.createServer(app);
const appUrl = APP_URL ?? `http://localhost:${PORT}`;

const main = async () => {
  await initRedis();
  initSocket(server);
  initFileProcessingWorker();
  server.listen(PORT, () => displayWelcomeMessage(appUrl));
};

main();
