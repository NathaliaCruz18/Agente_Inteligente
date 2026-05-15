import * as repository from '../data/get.repository';

export async function getTimeLogs(taskId: string, userId?: string) {
  return repository.getTimeLogsByTaskId(taskId, userId);
}

export async function getActiveLog(userId: string) {
  return repository.getActiveTimeLogForUser(userId);
}
