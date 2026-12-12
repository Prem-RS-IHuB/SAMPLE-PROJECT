import { describe, it, expect } from 'vitest';
import { verifyPaymentGatewayConfig } from '../../src/services/payment.js';

describe('Payment Gateway Configuration', () => {
  it('verifies PAYMENT_WEBHOOK_SECRET is configured for checkout webhooks', () => {
    const status = verifyPaymentGatewayConfig();
    expect(status.configured).toBe(true);
  });
});
