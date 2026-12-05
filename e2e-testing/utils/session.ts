import { expect, type APIResponse, type BrowserContext, type Page } from "@playwright/test";
import { API_URL } from "@env";

/** The refresh token the signed-in browser holds (an HttpOnly cookie set by the API); fails if it holds none. */
export async function expectBrowserRefreshToken(context: BrowserContext): Promise<string> {
  const token = (await context.cookies(API_URL)).find((c) => c.name === "refresh_token")?.value;
  expect(token, "the signed-in browser holds a refresh token").toBeDefined();
  return token!;
}

/** AUTH-05/09: presenting this refresh token, the way the browser would, is refused with 401. */
export async function expectRefreshTokenRefused(page: Page, token: string): Promise<void> {
  const res: APIResponse = await page.request.post(`${API_URL}/auth/refresh`, { headers: { Cookie: `refresh_token=${token}` } });
  expect(res.status(), "POST /auth/refresh with the token held before signing out").toBe(401);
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
