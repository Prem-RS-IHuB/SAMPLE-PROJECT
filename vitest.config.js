import { defineConfig } from 'vitest/config';
import { registerTestHooks } from './src/setup/testHooks.js';

export default defineConfig({
  plugins: [registerTestHooks()],
});
