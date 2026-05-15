import { formatDate } from "date-fns";
import type { TaskMessage } from "../types";

export const groupMessagesByDate = (messages: TaskMessage[]) => {
  const grouped: { [key: string]: TaskMessage[] } = {};

  messages.forEach((message) => {
    const dateKey = formatDate(message.created_at, "yyyy-MM-dd");
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(message);
  });

  return grouped;
};
