import { defineConfig } from "vitest/config";

// Runs every package's tests with that package's own vitest.config.ts.
export default defineConfig({
  test: {
    projects: [
      "*/vitest.config.ts",

      // blockchain's config has its own `projects`, which vitest ignores when it loads
      // that config as a project, so its two projects are repeated here. Keep them in sync.
      "!blockchain/vitest.config.ts",
      {
        test: {
          name: "blockchain:node",
          root: "./blockchain",
          include: ["src/{tx-manager,viem}/**/*.test.ts"],
          clearMocks: true,
        },
      },
      {
        test: {
          name: "blockchain:wagmi",
          root: "./blockchain",
          include: ["src/wagmi/**/*.test.ts"],
          environment: "jsdom",
          restoreMocks: true,
          clearMocks: true,
        },
      },
    ],
  },
});
