/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",

  // gesture-handler installs native bindings on mount; without this setup any
  // test that renders GestureHandlerRootView breaks.
  setupFiles: [
    "<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js",
  ],

  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],

  // Jest 30 also collects `.mjs` tests; the tooling tests run on node:test
  // (`pnpm test:tooling`), not on Jest.
  testPathIgnorePatterns: [
    "/node_modules/",
    "<rootDir>/tests/tooling/",
    // the video skill carries its own node:test suite and sample code
    "<rootDir>/.agents/skills/video-arquitetura-citi/",
    "<rootDir>/.claude/skills/video-arquitetura-citi/",
  ],

  // These aliases must agree with tsconfig.json. Order matters:
  // "@/assets/*" is more specific and has to be evaluated before "@/*".
  moduleNameMapper: {
    // Metro turns an SVG into a component; Jest gets a stand-in. It must come
    // before the aliases, or "@/assets/..." would resolve to the raw file.
    "\\.svg$": "<rootDir>/test/mocks/svg.tsx",
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@test/(.*)$": "<rootDir>/test/$1",
  },

  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/app/**",
    "!src/styles/**",
    "!**/__tests__/**",
    "!**/index.ts",
    // Type-only files emit no code: 0% on them is noise, not risk.
    "!src/**/types.ts",
  ],

  // A floor, not a target. The policy for raising it lives in
  // docs/conventions/testing.md.
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 60,
      functions: 70,
      lines: 70,
    },
  },
};
