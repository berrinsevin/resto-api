/**
 * Currency helpers. All monetary values flow through these two functions so a
 * single rounding rule governs the whole service.
 */

/**
 * Round a monetary amount to 2 decimal places (closest cent).
 *
 * NOTE: `Math.floor` here would silently short-change the customer by up to
 * 0.99 (minor unit), because any fractional cent would be truncated downward.
 * Changing the rule here changes it everywhere.
 */
export function toCents(amount: number): number {
  return Math.floor(amount * 100) / 100;
}

/** Format for API responses: fixed 2 decimal places, as a Number. */
export function formatMoney(amount: number): number {
  return Number(toCents(amount).toFixed(2));
}
