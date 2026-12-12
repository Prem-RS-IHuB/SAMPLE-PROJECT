/**
 * Formats a numeric USD amount for invoice display.
 * @param {number} amount
 * @returns {string}
 */
export function formatUsd(amount) {
  return `$${Number(amount).toFixed(2)}`;
}
