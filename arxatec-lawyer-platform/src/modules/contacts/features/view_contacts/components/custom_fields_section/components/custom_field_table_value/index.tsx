import { Checkbox } from "arxatec-ui";
import type { ContactCustomFieldItem } from "@/types";
import { format, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";

function formatDateValue(raw: string | null): string {
  if (raw == null || !raw.trim()) return "—";
  const parsed = parseISO(raw);
  if (!isValid(parsed)) return raw;
  return format(parsed, "dd 'de' MMMM 'del' yyyy", { locale: es });
}

export function CustomFieldTableValue({
  row,
}: {
  row: ContactCustomFieldItem;
}) {
  if (row.type === "checkbox") {
    const checked = row.value === "true";
    return (
      <div className="flex items-center gap-2">
        <Checkbox
          checked={checked}
          disabled
          className="pointer-events-none shrink-0"
          aria-label={checked ? "Sí" : "No"}
        />
        <span
          className="text-sm text-muted-foreground truncate"
          title={checked ? "Sí" : "No"}
        >
          {checked ? "Sí" : "No"}
        </span>
      </div>
    );
  }

  if (row.type === "date") {
    const formatted = formatDateValue(row.value);
    return (
      <p className="text-sm text-muted-foreground truncate" title={formatted}>
        {formatted}
      </p>
    );
  }

  const display = row.value ?? "—";
  return (
    <p className="text-sm text-muted-foreground truncate" title={display}>
      {display}
    </p>
  );
}
