// Dollar amounts as integer cents, so "$247", "$247.00" and "US$247.00" compare equal.

const MONEY = /(?:US)?\$\s?([0-9][0-9,]*(?:\.[0-9]{2})?)/g;

export function parseMoney(text = '') {
  return [...String(text).matchAll(MONEY)].map((m) => Math.round(parseFloat(m[1].replace(/,/g, '')) * 100));
}

export const formatCents = (cents) => `$${(cents / 100).toFixed(2)}`;

/** True when the text shows this exact amount somewhere. */
export const showsAmount = (text, cents) => parseMoney(text).includes(cents);

/**
 * The price the page should headline right now, from a schedule like
 * [{ until: '2027-01-01T00:00:00-07:00', price: '$199.99' }, { price: '$247' }].
 */
export function scheduledPrice(schedule = [], now = Date.now()) {
  const entry = schedule.find((s) => !s.until || now < Date.parse(s.until));
  return entry?.price ?? null;
}
