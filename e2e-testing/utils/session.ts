import type { APIResponse, BrowserContext, Page } from "@playwright/test";
import { API_URL } from "@env";

/** The refresh token the browser holds right now (an HttpOnly cookie set by the API), or undefined when signed out. */
export async function browserRefreshToken(context: BrowserContext): Promise<string | undefined> {
  return (await context.cookies(API_URL)).find((c) => c.name === "refresh_token")?.value;
}

/** Presents a refresh token to the API the way the browser would, bound to this page's context. */
export function presentRefreshToken(page: Page, token: string): Promise<APIResponse> {
  return page.request.post(`${API_URL}/auth/refresh`, { headers: { Cookie: `refresh_token=${token}` } });
}
