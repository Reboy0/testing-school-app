// The only file in this package's tests that reads process.env. Imported everywhere as #test/env.
import { bool, cleanEnv, url } from "envalid";

export const { CI, NEXT_PUBLIC_API_URL } = cleanEnv(process.env, {
  CI: bool({ default: false }),
  // A fake origin only MSW answers (test/api-mock.ts); lib/api.ts reads it as the API root.
  NEXT_PUBLIC_API_URL: url({ default: "http://api.test" }),
});
