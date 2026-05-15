import * as repository from '../data/create.repository';
import { parseTimeStringToSeconds } from '../../utils/time_parser';

export async function startTimer(taskId: string, userId: string) {
  const activeTimer = await repository.findActiveTimeLog(taskId, userId);
  if (activeTimer) {
    return activeTimer;
  }

  return repository.createTimeLog({
    task_id: taskId,
    user_id: userId,
    start_time: new Date(),
  });
}

export async function stopTimer(taskId: string, userId: string, description?: string) {
  const activeTimer = await repository.findActiveTimeLog(taskId, userId);
  if (!activeTimer) {
    throw new Error('No active timer found for this task');
  }

  const endTime = new Date();
  const startTime = new Date(activeTimer.start_time);
  const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

  return repository.updateTimeLog(activeTimer.id, {
    end_time: endTime,
    duration,
    description,
  });
}

export async function createManualEntry(data: {
  task_id: string;
  user_id: string;
  time_string?: string;
  start_time: Date;
  end_time?: Date;
  duration?: number;
  description?: string;
}) {
  let finalDuration = data.duration;
  let finalEndTime = data.end_time;

  if (data.time_string) {
    finalDuration = parseTimeStringToSeconds(data.time_string);
    if (!finalEndTime) {
      finalEndTime = new Date(new Date(data.start_time).getTime() + finalDuration * 1000);
    }
  } else if (data.start_time && finalEndTime && !finalDuration) {
    finalDuration = Math.floor(
      (new Date(finalEndTime).getTime() - new Date(data.start_time).getTime()) / 1000,
    );
  }

  if (finalDuration !== undefined && finalDuration < 0) {
    throw new Error('Duration cannot be negative');
  }

  return repository.createTimeLog({
    task_id: data.task_id,
    user_id: data.user_id,
    start_time: data.start_time,
    end_time: finalEndTime,
    duration: finalDuration,
    description: data.description,
  });
}
