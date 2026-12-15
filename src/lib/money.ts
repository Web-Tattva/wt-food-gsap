/** Price formatting. Client-safe, no imports. */

const formatters = new Map<string, Intl.NumberFormat>();

/** 349 -> "₹349" (en-IN, INR). Whole numbers only show no decimals. */
export function formatPrice(amount: number, currency: string, locale: string): string {
  const key = `${locale}|${currency}|${Number.isInteger(amount)}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      minimumFractionDigits: 0,
    });
    formatters.set(key, f);
  }
  return f.format(amount);
}

/** Replace {key} placeholders (client-safe twin of fillTemplate for UI strings). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
