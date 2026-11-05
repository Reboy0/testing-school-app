import type { ApiClient, ApiResponse } from "#client/api-client";

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

// One endpoint per function, client first. Each answers the raw response:
// the session arrives in its Set-Cookie headers, which the caller keeps.

export const register = (api: ApiClient, input: Registration): PromiseLike<ApiResponse> =>
  api.request({ method: "POST", url: "/auth/register", body: input });

export const signIn = (api: ApiClient, credentials: Credentials): PromiseLike<ApiResponse> =>
  api.request({ method: "POST", url: "/auth/login", body: credentials });

export const refreshSession = (api: ApiClient): PromiseLike<ApiResponse> =>
  api.request({ method: "POST", url: "/auth/refresh" });

export const forgotPassword = (api: ApiClient, email: string): PromiseLike<ApiResponse> =>
  api.request({ method: "POST", url: "/auth/forgot-password", body: { email } });

export const resetPassword = (api: ApiClient, token: string, password: string): PromiseLike<ApiResponse> =>
  api.request({ method: "POST", url: "/auth/reset-password", body: { token, password } });
