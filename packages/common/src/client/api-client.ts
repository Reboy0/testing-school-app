import type { Server } from "node:http";
import request from "supertest";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequest {
  method: HttpMethod;
  url: string;
  body?: string | object;
  query?: Record<string, string | number | boolean>;
  headers?: Record<string, string | string[]>;
}

export type ApiResponse = request.Response;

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

/** The cookies a response set, as the `name=value` pairs a later request sends back. */
export function responseCookies(res: ApiResponse): string[] {
  const headers = (res.headers["set-cookie"] ?? []) as unknown as string[];
  return headers.map((cookie) => cookie.split(";")[0]);
}

/**
 * Generic HTTP transport for every test suite. Its target is an in-process
 * http.Server (API tests) or a base URL (E2E). It knows the target, the path
 * prefix and the session cookies, and nothing about resources: an endpoint is
 * a request function in `requests/`, never a method here.
 */
export class ApiClient {
  private cookies: readonly string[] = [];
  private readonly prefix: string;

  constructor(
    private readonly target: string | Server,
    options: { prefix?: string } = {},
  ) {
    this.prefix = options.prefix ?? "";
  }

  /** The session this client sends, as `name=value` pairs. */
  setCookies(cookies: readonly string[]): void {
    this.cookies = cookies;
  }

  /**
   * The raw response, for status, header and negative-case assertions: it
   * never rejects on 4xx/5xx. Supertest's own Test comes back, so a spec can
   * still chain `.set()`, `.send()` and `.expect()` on it.
   */
  request(req: ApiRequest): request.Test {
    const method = req.method.toLowerCase() as Lowercase<HttpMethod>;
    let call = request(this.target)[method](`${this.prefix}${req.url}`);
    if (this.cookies.length > 0) call = call.set("Cookie", [...this.cookies]);
    for (const [name, value] of Object.entries(req.headers ?? {})) call = call.set(name, value as string);
    if (req.query) call = call.query(req.query);
    if (req.body !== undefined) call = call.send(req.body);
    return call;
  }

  get<T>(url: string, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "GET", url });
  }

  post<T>(url: string, body?: string | object, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "POST", url, body });
  }

  put<T>(url: string, body?: string | object, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "PUT", url, body });
  }

  patch<T>(url: string, body?: string | object, opts?: RequestOptions): Promise<T> {
    return this.unwrap<T>({ ...opts, method: "PATCH", url, body });
  }

  async delete(url: string, opts?: RequestOptions): Promise<void> {
    await this.unwrap<unknown>({ ...opts, method: "DELETE", url });
  }

  private async unwrap<T>(req: ApiRequest): Promise<T> {
    const res = await this.request(req);
    if (res.status >= 400) throw new ApiError(req.method, req.url, res.status, res.body);
    return res.body as T;
  }
}
