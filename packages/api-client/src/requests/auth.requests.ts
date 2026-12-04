import type { LoginInput, RegisterInput } from "@school/shared";
import { ApiClient } from "#client/api-client";

// One endpoint per function, client first, no assertions. Specs that assert status codes use api.request() directly.

export const register = (api: ApiClient, input: RegisterInput) => api.post<{ id: string }>("/auth/register", input);

export const login = (api: ApiClient, input: LoginInput) => api.request({ method: "POST", url: "/auth/login", body: input });

export const refresh = (api: ApiClient) => api.request({ method: "POST", url: "/auth/refresh" });

export const logout = (api: ApiClient) => api.request({ method: "POST", url: "/auth/logout" });

export const forgotPassword = (api: ApiClient, email: string) =>
  api.request({ method: "POST", url: "/auth/forgot-password", body: { email } });

export const resetPassword = (api: ApiClient, token: string, password: string) =>
  api.request({ method: "POST", url: "/auth/reset-password", body: { token, password } });
