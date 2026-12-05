import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Optional: allows using describe, it, expect without importing them
    globals: true, 
  },
});