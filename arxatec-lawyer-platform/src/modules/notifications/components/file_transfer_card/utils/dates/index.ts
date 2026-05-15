import { isValid, parseISO } from "date-fns";

export const safeParseDate = (value?: string | Date | null): Date | null => {
    if (!value) return null;

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }

    if (typeof value !== "string") return null;

    const parsed = parseISO(value);
    return isValid(parsed) ? parsed : null;
};