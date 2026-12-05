import type { Server } from "node:http";
import request from "supertest";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequest {
  method: HttpMethod;
  url: string;
  body?: unknown;
  query?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
}

export interface ApiResponse<T = unknown> {
  status: number;
  body: T;
  headers: Record<string, string | string[]>;
  /** The cookies the response set, by name (value only; attributes are in `headers['set-cookie']`). */
  cookies: Record<string, string>;
}

export type RequestOptions = Omit<ApiRequest, "method" | "url" | "body">;

export class ApiError extends Error {
  constructor(
    readonly method: HttpMethod,
    readonly url: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`${method} ${url} -> ${status}: ${JSON.stringify(body)}`);
    this.name = "ApiError";
  }
}

/**
 * Generic HTTP transport, nothing about resources. Target: an http.Server (in-process API tests) or a base URL (E2E).
 *
 * The school API authenticates with the `access_token` cookie and answers with the bare resource (no `{ data }`
 * envelope), so `setToken` sends a cookie and `get`/`post`/… return the body as it is.
 */
export class ApiClient {
  private readonly cookies = new Map<string, string>();

  constructor(private readonly target: string | Server) {}

  /** Signs every following request in as the token's user; no argument signs out. */
  setToken(token?: string): void {
    this.setCookie("access_token", token);
  }

  /** Sends a cookie with every following request (`cart_token`, `refresh_token`); no value drops it. */
  setCookie(name: string, value?: string): void {
    if (value === undefined) this.cookies.delete(name);
    else this.cookies.set(name, value);
  }

  /** Raw response: use for status-code, header and negative-case assertions. Never throws on 4xx/5xx. */
  async request<T = unknown>(req: ApiRequest): Promise<ApiResponse<T>> {
    const method = req.method.toLowerCase() as "get" | "post" | "put" | "patch" | "delete";
    let call = request(this.target)[method](req.url);
    const cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
    if (cookie) call = call.set("Cookie", cookie);
    if (req.headers) call = call.set(req.headers);
    if (req.query) call = call.query(req.query);
    if (req.body !== undefined) call = call.send(req.body as object);
    const res = await call;
    const headers = res.headers as Record<string, string | string[]>;
    return { status: res.status, body: res.body as T, headers, cookies: parseSetCookie(headers["set-cookie"]) };
  }

  get<T>(url: string, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "GET", url });
  }

  post<T>(url: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "POST", url, body });
  }

  put<T>(url: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "PUT", url, body });
  }

  patch<T>(url: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "PATCH", url, body });
  }

  async delete(url: string, opts?: RequestOptions): Promise<void> {
    await this.unwrap<unknown>({ ...opts, method: "DELETE", url });
  }

  private async unwrap<T>(req: ApiRequest): Promise<T> {
    const res = await this.request<T>(req);
    if (res.status >= 400) throw new ApiError(req.method, req.url, res.status, res.body);
    return res.body;
  }
}

function parseSetCookie(header: string | string[] | undefined): Record<string, string> {
  const lines = header === undefined ? [] : Array.isArray(header) ? header : [header];
  return Object.fromEntries(
    lines.map((line) => {
      const [pair] = line.split(";");
      const eq = pair.indexOf("=");
      return [pair.slice(0, eq).trim(), decodeURIComponent(pair.slice(eq + 1).trim())];
    }),
  );
}
