export const today = new Date();
export const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);
export const tomorrow = new Date();
tomorrow.setDate(today.getDate() + 1);
export const dayAfterTomorrow = new Date();
dayAfterTomorrow.setDate(today.getDate() + 2);

export const setTime = (date: Date, hours: number, minutes = 0): Date => {
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
};
