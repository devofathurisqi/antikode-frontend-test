export const CAKE_WORDING_LIMIT = 50;
export const GREETING_LIMIT = 500;
export const MAX_QUANTITY = 99;

export const DELIVERY_TIMES = [
  "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00",
] as const;

const shopClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function inJakarta(now = new Date()) {
  const parts = Object.fromEntries(shopClock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function displaySize(size: string) {
  if (!size || size === "Default Title") return "Standard";
  return /^\d+$/.test(size) ? `${size} cm` : size;
}

export function shortPrice(amount: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format(amount / 1000);
}

export function fullPrice(amount: number, currency = "IDR") {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}
