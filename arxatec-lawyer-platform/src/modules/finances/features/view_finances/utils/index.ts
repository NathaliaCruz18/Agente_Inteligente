export function startOfDayMs(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function fileIdsKey(files: { id: string }[] | undefined): string {
  return [...(files ?? [])]
    .map((f) => f.id)
    .sort()
    .join(",");
}

const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export function formatCurrency(amount: number | string): string {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  if (Number.isNaN(value)) return "S/. 0.00";
  return currencyFormatter.format(value);
}
