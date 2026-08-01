export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value)
}

// "YYYY-MM-DD" / "YYYY-MM" parsed as UTC by `new Date()` then rendered in a
// timezone behind UTC rolls back a calendar day/month. Parse the components
// explicitly as local time instead.
export function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day || 1)
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parseLocalDate(value))
}

export function formatMonth(value: string, options: Intl.DateTimeFormatOptions = { month: "short" }) {
  return new Intl.DateTimeFormat("en-US", options).format(parseLocalDate(value))
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(value)
}
