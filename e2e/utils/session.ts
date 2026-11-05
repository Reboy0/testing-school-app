import type { BrowserContext } from "@playwright/test";
import type { ApiResponse } from "@school/common";
import { env } from "@env";

/** The session a response set, put into a browser so it starts signed in. */
export async function addSessionCookies(context: BrowserContext, res: ApiResponse): Promise<void> {
  const headers = (res.headers["set-cookie"] ?? []) as unknown as string[];
  await context.addCookies(
    headers.map((header) => {
      const [pair] = header.split(";");
      const separator = pair.indexOf("=");
      return {
        name: pair.slice(0, separator),
        value: pair.slice(separator + 1),
        url: env.API_URL,
        httpOnly: true,
        sameSite: "Lax" as const,
      };
    }),
  );
}

/** A browser's cookies, as the `name=value` pairs an API client sends. */
export async function browserCookies(context: BrowserContext): Promise<string[]> {
  return (await context.cookies()).map((cookie) => `${cookie.name}=${cookie.value}`);
}
