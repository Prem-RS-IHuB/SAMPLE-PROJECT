import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const PROMO_RULES = {
  SAVE10: { rate: 0.10, minSubtotal: 0 },
  WELCOME20: { rate: 0.20, minSubtotal: 50 },
  HOLIDAY15: { rate: 0.15, minSubtotal: 30 },
};

/**
 * Returns the list of active promo codes and their discount rules.
 * @returns {Array<{ code: string, rate: number, minSubtotal: number }>}
 */
export function getAvailablePromoCodes() {
  return Object.entries(PROMO_RULES).map(([code, rule]) => ({
    code,
    rate: rule.rate,
    minSubtotal: rule.minSubtotal,
  }));
}

/**
 * Rounds a monetary value to 2 decimal places using standard half-up rounding.
 * Used across subtotal, discount, tax, and final order totals.
 * @param {number} amount
 * @returns {number}
 */
export function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates subtotal, promo discount, tax, shipping, and final total for an order.
 * @param {Array<{ unitPrice: number, quantity: number }>} items
 * @param {string} [promoCode]
 * @returns {{ subtotal: number, discount: number, tax: number, shipping: number, total: number }}
 */
export function calculateOrderTotals(items, promoCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'EMPTY_ORDER', 'Order must contain at least one item');
  }

  const subtotal = roundCurrency(
    items.reduce((sum, item) => {
      if (typeof item.unitPrice !== 'number' || item.unitPrice < 0 || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new AppError(400, 'INVALID_ITEM', 'Each item must have a valid unitPrice and positive integer quantity');
      }
      return sum + item.unitPrice * item.quantity;
    }, 0)
  );

  let discount = 0;
  if (promoCode) {
    const normalizedCode = promoCode.toUpperCase();
    const rule = PROMO_RULES[normalizedCode];
    if (!rule) {
      throw new AppError(400, 'INVALID_PROMO_CODE', `Promo code "${promoCode}" is not valid`);
    }
    if (subtotal < rule.minSubtotal) {
      throw new AppError(
        400,
        'PROMO_MINIMUM_NOT_MET',
        `Promo code "${normalizedCode}" requires a minimum subtotal of $${rule.minSubtotal}`
      );
    }
    discount = roundCurrency(subtotal * rule.rate);
  }

  const discountedSubtotal = roundCurrency(subtotal - discount);
  const tax = roundCurrency(discountedSubtotal * env.taxRate);
  const shipping = discountedSubtotal >= env.freeShippingThreshold ? 0 : env.shippingFee;
  const total = roundCurrency(discountedSubtotal + tax + shipping);

  return { subtotal, discount, tax, shipping, total };
}
