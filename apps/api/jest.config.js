module.exports = {
  preset: "ts-jest",
  // Transpile only: ts-jest's type checker cannot see package.json `imports`,
  // which @school/shared and @school/common use. `pnpm typecheck` checks types.
  transform: { "^.+\\.ts$": ["ts-jest", { tsconfig: "<rootDir>/tsconfig.jest.json" }] },
  testEnvironment: "node",
  testPathIgnorePatterns: ["/node_modules/", "/test/"],
  moduleNameMapper: {
    "^@src/(.*)$": "<rootDir>/src/$1",
    "^@test/(.*)$": "<rootDir>/test/$1",
  },
};
