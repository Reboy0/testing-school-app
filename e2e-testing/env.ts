// The only file of the E2E package that reads process.env. Fails at startup naming any missing variable.
// Each variable is exported by its own name: `import { API_URL } from '@env'`.
import "dotenv/config";
import { bool, cleanEnv, url } from "envalid";

export const { BASE_URL, API_URL, DATABASE_URL, CI } = cleanEnv(process.env, {
  BASE_URL: url(),
  API_URL: url(),
  DATABASE_URL: url(),
  CI: bool({ default: false }),
});
