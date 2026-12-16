import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createHealthRouter } from '../../src/routes/health.js';

describe('Health Router', () => {
  it('uses default environment and version when options are omitted', async () => {
    const app = express();
    app.use(createHealthRouter());

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('ecommerce-checkout-api');
  });

  it('respects custom appEnv and appVersion options', async () => {
    const app = express();
    app.use(createHealthRouter({ appEnv: 'staging', appVersion: '2.0.0' }));

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.environment).toBe('staging');
    expect(res.body.version).toBe('2.0.0');
  });
});
