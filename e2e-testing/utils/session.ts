import { expect, type APIResponse, type BrowserContext, type Page } from "@playwright/test";
import { API_URL } from "@env";

/** The refresh token the browser holds right now (an HttpOnly cookie set by the API), or undefined when signed out. */
export async function browserRefreshToken(context: BrowserContext): Promise<string | undefined> {
  return (await context.cookies(API_URL)).find((c) => c.name === "refresh_token")?.value;
}

/** Presents a refresh token to the API the way the browser would, bound to this page's context. */
export function presentRefreshToken(page: Page, token: string): Promise<APIResponse> {
  return page.request.post(`${API_URL}/auth/refresh`, { headers: { Cookie: `refresh_token=${token}` } });
}

/**
 * Signs this browser in without the login form. The API sets the session as HttpOnly cookies, so the request goes
 * through page.request: the cookies land in this context, and a guest cart cookie already there is sent along, so
 * the API hands that cart over to the account exactly as a sign-in through the form would.
 */
export async function signInBrowser(page: Page, user: { email: string; password: string }): Promise<void> {
  const res = await page.request.post(`${API_URL}/auth/login`, { data: { email: user.email, password: user.password } });
  await expect(res).toBeOK();
}
