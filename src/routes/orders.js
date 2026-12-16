import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { reserveItems } from '../services/inventory.js';
import { calculateOrderTotals, formatPromoCatalog, getAvailablePromoCodes } from '../services/pricing.js';

export const ordersRouter = Router();

const ordersStore = new Map();

/**
 * Clears all stored orders (used by tests).
 */
export function clearOrders() {
  ordersStore.clear();
}

ordersRouter.get('/promos', (_req, res) => {
  const promos = formatPromoCatalog(getAvailablePromoCodes());
  res.status(200).json({ count: promos.length, promos });
});

ordersRouter.use(requireAuth);

ordersRouter.get('/', (req, res) => {
  const orders = Array.from(ordersStore.values()).filter(
    (o) => req.user.role === 'admin' || o.customerEmail === req.user.email
  );
  res.status(200).json({ count: orders.length, orders });
});

ordersRouter.post('/', (req, res, next) => {
  try {
    const { customerEmail, items, promoCode } = req.body ?? {};
    const resolvedEmail = customerEmail ?? req.user.email;

    if (!resolvedEmail || typeof resolvedEmail !== 'string' || !resolvedEmail.includes('@')) {
      throw new AppError(400, 'INVALID_CUSTOMER_EMAIL', 'A valid customerEmail is required');
    }

    const lineItems = reserveItems(items);
    const totals = calculateOrderTotals(lineItems, promoCode);

    const order = {
      id: `ord_${randomUUID().slice(0, 8)}`,
      status: 'confirmed',
      customerEmail: resolvedEmail,
      promoCode: promoCode ? promoCode.toUpperCase() : null,
      items: lineItems,
      pricing: totals,
      createdAt: new Date().toISOString(),
    };

    ordersStore.set(order.id, order);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/:id', (req, res, next) => {
  const order = ordersStore.get(req.params.id);
  if (!order) {
    return next(new AppError(404, 'ORDER_NOT_FOUND', `Order "${req.params.id}" not found`));
  }
  return res.status(200).json(order);
});
