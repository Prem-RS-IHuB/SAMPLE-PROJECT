import { describe, it, expect } from 'vitest';
import { warmUpInventoryCache } from '../../src/services/cache.js';

describe('Inventory Cache Warm-up', () => {
  it('completes async cache warm-up within the 30ms SLA', async () => {
    const result = await warmUpInventoryCache();
    expect(result.warmed).toBe(true);
    expect(result.latencyMs).toBeLessThanOrEqual(30);
  });
});
