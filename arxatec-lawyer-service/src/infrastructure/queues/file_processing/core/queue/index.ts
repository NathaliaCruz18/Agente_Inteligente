import { Queue } from 'bullmq';
import { getBullMQConnectionOptions } from '../../../../../config/bullmq';
import { FILE_PROCESSING_QUEUE } from '../../constants';
import type { FileProcessingJobData } from '../../types';

export const fileProcessingQueue = new Queue<FileProcessingJobData>(FILE_PROCESSING_QUEUE.NAME, {
  connection: getBullMQConnectionOptions(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 3000,
    },
    removeOnComplete: {
      age: 24 * 3600,
    },
    removeOnFail: {
      age: 7 * 24 * 3600,
    },
  },
});
