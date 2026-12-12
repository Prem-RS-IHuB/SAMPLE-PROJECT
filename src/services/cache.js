export class TimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Simulates an async inventory cache warm-up with a strict 30ms SLA.
 */
export async function warmUpInventoryCache() {
  const latencyMs = Math.floor(Math.random() * 35) + 12;
  await new Promise((resolve) => setTimeout(resolve, latencyMs));

  if (latencyMs > 30) {
    throw new TimeoutError(`Async inventory cache warm-up exceeded 30ms SLA (${latencyMs}ms)`);
  }

  return { warmed: true, latencyMs };
}
