import { defineConfig } from 'vitest/config';

// Kural testleri: Firebase emülatörüne karşı, sırayla (kurallar emülatörde proje başına tektir).
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
