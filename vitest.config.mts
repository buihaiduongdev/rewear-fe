import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const shared = {
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { env: { NEXT_PUBLIC_API_URL: 'http://localhost:5001/api' } },
};

export default defineConfig({
  test: {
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
