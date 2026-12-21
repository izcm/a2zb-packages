import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          include: ["src/{tx-manager,viem}/**/*.test.ts"],
          clearMocks: true,
        },
      },
      {
        test: {
          name: "wagmi",
          include: ["src/wagmi/**/*.test.ts"],
          environment: "jsdom",
          restoreMocks: true,

          // https://vitest.dev/api/mock.html#mockclear
          clearMocks: true,
        },
      },
    ],
  },
});
