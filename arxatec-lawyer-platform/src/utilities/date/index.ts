import { formatDate } from "date-fns";
import { es } from "date-fns/locale";

export const getCurrentDate = () => {
  return formatDate(new Date(), "dd 'de' MMMM 'del' yyyy", {
    locale: es,
  });
};

export const getCurrentDay = () => {
  return formatDate(new Date(), "EEEE", {
    locale: es,
  });
};

// Convert 12-hour time format (HH:mmam/pm) to 24-hour format (HH:mm)
export const convertTo24Hour = (time12: string): string => {
  const isPM = time12.toLowerCase().includes("pm");
  const isAM = time12.toLowerCase().includes("am");

  // Remove am/pm and split
  const timeWithoutPeriod = time12.replace(/am|pm/gi, "");
  const [hourStr, minuteStr] = timeWithoutPeriod.split(":");
  let hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  // Convert to 24-hour format
  if (isPM && hour !== 12) {
    hour += 12;
  } else if (isAM && hour === 12) {
    hour = 0;
  }

  const hourFormatted = hour.toString().padStart(2, "0");
  const minuteFormatted = minute.toString().padStart(2, "0");

  return `${hourFormatted}:${minuteFormatted}`;
};

export function combineDateAndTime(dateInput: Date | string, time: string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;

  // Convert to 24-hour format if it's in 12-hour format
  const time24 =
    time.toLowerCase().includes("am") || time.toLowerCase().includes("pm")
      ? convertTo24Hour(time)
      : time;

  const [hours, minutes] = time24.split(":").map(Number);

  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hour = Number.isFinite(hours) ? hours.toString().padStart(2, "0") : "00";
  const minute = Number.isFinite(minutes)
    ? minutes.toString().padStart(2, "0")
    : "00";

  // Enviamos wall clock (Y-M-D HH:mm) y el backend lo interpreta con timezone usuario.
  return `${year}-${month}-${day}T${hour}:${minute}:00.000Z`;
}

export function parseDateOnlyFromIso(dateIso: string): Date {
  const [datePart] = dateIso.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, 12, 0, 0, 0);
}

export function getHour(dateParam: string) {
  const match = dateParam.match(/T(\d{2}):(\d{2})/);
  if (match) {
    return `${match[1]}:${match[2]}`;
  }

  const date = new Date(dateParam);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

// Convert 24-hour time (HH:mm) to 12-hour format with AM/PM
export const convertTo12Hour = (time24: string): string => {
  const [hourStr, minuteStr] = time24.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const minuteFormatted = minute.toString().padStart(2, "0");

  return `${hour12.toString().padStart(2, "0")}:${minuteFormatted}${period}`;
};

// Convert time in "HH:mm" format to 12-hour format with AM/PM
export const formatTime12Hour = (hour: number, minute: number) => {
  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const minuteStr = minute.toString().padStart(2, "0");
  return `${hour12.toString().padStart(2, "0")}:${minuteStr}${period}`;
};
