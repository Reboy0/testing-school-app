import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["**/node_modules/**", "**/dist/**", "**/.next/**", "**/playwright-report/**", "**/test-results/**", "**/next-env.d.ts"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parser: tseslint.parser },
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.{1,2}/",
              message: "Use a path alias (@src/*, @test/*, @/*, @app/*, …), a #… subpath import, or a workspace package name.",
            },
          ],
        },
      ],
    },
  },
);
