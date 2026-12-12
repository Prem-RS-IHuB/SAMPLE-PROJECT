export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

/**
 * Validates that payment gateway webhook credentials are present in the environment.
 */
export function verifyPaymentGatewayConfig() {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) {
    throw new ConfigError('Missing required environment variable: PAYMENT_WEBHOOK_SECRET');
  }
  return { configured: true, provider: 'stripe-webhook' };
}
