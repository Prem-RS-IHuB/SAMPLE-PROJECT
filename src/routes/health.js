import { Router } from 'express';
import { env } from '../config/env.js';

/**
 * Creates a health router reflecting the active environment and version.
 * @param {{ appEnv?: string, appVersion?: string }} [options]
 */
export function createHealthRouter(options = {}) {
  const router = Router();
  const environment = options.appEnv ?? env.appEnv;
  const version = options.appVersion ?? env.appVersion;

  router.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'healthy',
      service: 'ecommerce-checkout-api',
      environment,
      version,
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
