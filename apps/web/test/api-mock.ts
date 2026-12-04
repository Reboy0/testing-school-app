// api-mock.ts: the fake backend for frontend component tests, from the testing-frontend-components skill.
// Copy it to <frontend>/test/api-mock.ts and change only the API_ROOT import below to the variable your app reads its
// API root from. Needs msw 3 and Vitest 4 or newer (on Vitest 3 + jsdom, Node's fetch rejects jsdom's AbortSignal).
//
// The component under test runs its real services and API client. MSW answers on the network (fetch, and
// XMLHttpRequest, which is what axios uses in jsdom), so a test sees exactly what went to the backend:
//
//   const create = mockApi('POST', 'blog/post/:id/comments', { status: 201, body: { statusCode: 201, data: comment } });
//   ...act like a user...
//   expect(create.requests).toEqual([expect.objectContaining({ path: 'blog/post/1/comments', body: { content: 'Hi' } })]);
//
// installApiMock() in the setup file starts the server and fails any test that sent a request no mockApi() answers.
import { afterAll, afterEach, beforeAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { NEXT_PUBLIC_API_URL as API_ROOT } from '#test/env';

const root = new URL(API_ROOT.endsWith('/') ? API_ROOT : `${API_ROOT}/`);

/** A file sent in multipart form data. */
export type SentFile = { filename: string; type: string; size: number };

/** One request the app sent. */
export type SentRequest = {
  method: string;
  /** Relative to the API root without the query (`blog/post/1/comments`); a full URL for any other origin. */
  path: string;
  query: Record<string, string>;
  /** Lower-case header names. */
  headers: Record<string, string>;
  /** Parsed JSON, form fields (files as SentFile), text, or undefined when there is no body. */
  body: unknown;
};

/** What the fake backend answers. `body` is sent as JSON; without it the response is empty (204 by default). */
export type Reply = { status?: number; body?: unknown; headers?: Record<string, string> } | { networkError: true };

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// jsdom's XMLHttpRequest enforces CORS: a cross-origin call with an Authorization or JSON header sends a preflight
// first, and the response must allow the origin.
function cors(request: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': request.headers.get('origin') ?? '*',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
    'Access-Control-Allow-Headers': request.headers.get('access-control-request-headers') ?? '*',
    'Access-Control-Expose-Headers': '*',
  };
}

export const server = setupServer(
  http.options('*', ({ request }) => new HttpResponse(null, { status: 204, headers: cors(request) })),
);

const unhandled: string[] = [];
server.events.on('request:unhandled', ({ request }) => {
  unhandled.push(`${request.method} ${request.url}`);
});

/** Start the fake backend for every test file. Call once from the Vitest setup file. */
export function installApiMock(): void {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    const missed = unhandled.splice(0);
    if (missed.length) throw new Error(`The app sent requests that no mockApi() answers:\n  ${missed.join('\n  ')}`);
  });
  afterAll(() => server.close());
}

/**
 * Answer `method path` for the rest of the test, and record every request it receives.
 * `path` is relative to the API root and may hold params (`blog/comment/:id`), or a full URL for a third party.
 * Put no query in `path`: assert it on `requests[i].query`. `reply` may be a function of the request and of how many
 * requests this handler answered before it; return a promise to hold the request in flight.
 */
export function mockApi(
  method: Method,
  path: string,
  reply: Reply | ((request: SentRequest, earlier: number) => Reply | Promise<Reply>) = {},
): { requests: SentRequest[] } {
  const requests: SentRequest[] = [];
  const route = http[method.toLowerCase() as Lowercase<Method>];
  server.use(
    route(new URL(path, root).href, async ({ request }) => {
      const sent = await toSentRequest(request);
      requests.push(sent); // recorded first, so a test can assert a request it holds in flight
      const r = typeof reply === 'function' ? await reply(sent, requests.length - 1) : reply;
      if ('networkError' in r) return HttpResponse.error();
      const init = { status: r.status ?? (r.body === undefined ? 204 : 200), headers: { ...cors(request), ...r.headers } };
      return r.body === undefined ? new HttpResponse(null, init) : HttpResponse.json(r.body as never, init);
    }),
  );
  return { requests };
}

async function toSentRequest(request: Request): Promise<SentRequest> {
  const url = new URL(request.url);
  const type = request.headers.get('content-type') ?? '';
  let body: unknown;
  // A JSON content type with no body (a GET that always sends the header) has nothing to parse.
  if (type.includes('application/json')) {
    const text = await request.clone().text();
    body = text === '' ? undefined : JSON.parse(text);
  }
  else if (type.includes('multipart/form-data')) body = await readMultipart(request, type);
  else if (type.includes('application/x-www-form-urlencoded')) body = Object.fromEntries(new URLSearchParams(await request.clone().text()));
  else {
    const text = await request.clone().text();
    body = text === '' ? undefined : text;
  }
  return {
    method: request.method,
    path: url.origin === root.origin && url.pathname.startsWith(root.pathname) ? url.pathname.slice(root.pathname.length) : `${url.origin}${url.pathname}`,
    query: Object.fromEntries(url.searchParams),
    headers: Object.fromEntries(request.headers),
    body,
  };
}

// Parsed by hand: undici's parser rejects the files that jsdom's XMLHttpRequest sends (axios uploads in jsdom).
async function readMultipart(request: Request, type: string): Promise<Record<string, string | SentFile>> {
  const boundary = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(type);
  if (!boundary) return {};
  const raw = Buffer.from(await request.clone().arrayBuffer()).toString('latin1');
  const fields: Record<string, string | SentFile> = {};
  for (const part of raw.split(`--${boundary[1] ?? boundary[2]}`)) {
    const m = /^\r\n([\s\S]*?)\r\n\r\n([\s\S]*)\r\n$/.exec(part);
    const name = m && /name="([^"]*)"/i.exec(m[1])?.[1];
    if (!m || name === undefined || name === null) continue;
    const filename = /filename="([^"]*)"/i.exec(m[1])?.[1];
    fields[name] =
      filename === undefined
        ? Buffer.from(m[2], 'latin1').toString('utf8')
        : { filename, type: /content-type:\s*([^\r\n]+)/i.exec(m[1])?.[1] ?? '', size: m[2].length };
  }
  return fields;
}
