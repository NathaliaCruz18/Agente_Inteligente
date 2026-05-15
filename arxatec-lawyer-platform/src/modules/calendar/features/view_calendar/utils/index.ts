import { formatTime12Hour } from "@/utilities";

// Generate time slots every 15 minutes in 12-hour format
export const generateTimeSlots = () => {
  const slots: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const timeString = formatTime12Hour(hour, minute);
      slots.push(timeString);
    }
  }
  return slots;
};

export const timeSlots = generateTimeSlots();

// Get current time rounded to the next 15-minute interval
export const getCurrentTime = () => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;

  if (roundedMinutes === 60) {
    hours = hours + 1;
    return formatTime12Hour(hours, 0);
  }

  return formatTime12Hour(hours, roundedMinutes);
};
