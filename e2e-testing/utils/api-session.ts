import { ApiClient, login } from "@api/index";
import type { CreatedUser } from "@fixture/test";
import { API_URL } from "@env";

/**
 * A Node-side API client signed in as `user`, for arranging that user's own data (their account's cart) before the
 * browser acts. It never touches the browser's session: the browser signs in through page.request.
 */
export async function apiSignedInAs(user: Pick<CreatedUser, "email" | "password">): Promise<ApiClient> {
  const client = new ApiClient(API_URL);
  const res = await login(client, { email: user.email, password: user.password });
  if (res.status !== 200) throw new Error(`sign-in for ${user.email} -> ${res.status}: ${JSON.stringify(res.body)}`);
  client.setToken(res.cookies.access_token);
  return client;
}
