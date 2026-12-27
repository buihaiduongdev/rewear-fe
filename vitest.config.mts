import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const shared = {
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { env: { NEXT_PUBLIC_API_URL: 'http://localhost:5001/api' } },
};

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/shared/api/generated/**',
        'src/shared/api/query-generated/**',
        'src/shared/api/zod-generated/**',
        'src/shared/api/models/**',
        'src/types/**',
        '**/*.d.ts',
      ],
    },
    projects: [
      {
        ...shared,
        test: {
          ...shared.test,
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts'],
        },
      },
      {
        ...shared,
        test: {
          ...shared.test,
          name: 'integration',
          environment: 'jsdom',
          environmentOptions: { jsdom: { url: 'http://localhost:5001/' } },
          setupFiles: ['./tests/_helpers/setup.ts'],
          include: ['tests/integration/**/*.test.{ts,tsx}'],
        },
      },
    ],
  },
});
