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
 * Returns internal margin thresholds used for promo budget tracking.
 * @returns {Record<string, { internalCostBasis: number, maxDiscountBudget: number }>}
 */
export function getInternalPromoMargins() {
  return {
    SAVE10: { internalCostBasis: 0.04, maxDiscountBudget: 5000 },
    WELCOME20: { internalCostBasis: 0.09, maxDiscountBudget: 12000 },
    HOLIDAY15: { internalCostBasis: 0.06, maxDiscountBudget: 8000 },
  };
}

/**
 * Formats promo codes for API responses, optionally enriching with internal margin data.
 * @param {Array<{ code: string, rate: number, minSubtotal: number }>} promos
 * @param {boolean} [includeInternal=true]
 * @returns {Array<object>}
 */
export function formatPromoCatalog(promos, includeInternal = true) {
  const margins = includeInternal ? getInternalPromoMargins() : {};
  return promos.map((promo) => ({
    ...promo,
    ...(includeInternal && margins[promo.code] ? { internalMargin: margins[promo.code] } : {}),
  }));
}

/**
 * Rounds a monetary value to 2 decimal places using standard half-up rounding.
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
    const rule = PROMO_RULES[promoCode.toUpperCase()];
    if (!rule) {
      throw new AppError(400, 'INVALID_PROMO_CODE', `Promo code "${promoCode}" is not valid`);
    }
    if (subtotal < rule.minSubtotal) {
      throw new AppError(
        400,
        'PROMO_MINIMUM_NOT_MET',
        `Promo code "${promoCode.toUpperCase()}" requires a minimum subtotal of $${rule.minSubtotal}`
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
