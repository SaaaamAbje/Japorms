const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const formatPrice = (value: number) => peso.format(value);
export const formatDate = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));

/** Today in the viewer's own time zone as YYYY-MM-DD. Call from event handlers only. */
export function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
