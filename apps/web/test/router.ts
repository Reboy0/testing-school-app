import { type Mock, vi } from "vitest";

type RouterMethod = "push" | "replace" | "back" | "refresh" | "prefetch";

/** The Next.js router as the app sees it in tests (mocked in vitest.setup.ts). Assert navigation on it. */
export const router: Record<RouterMethod, Mock> = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};
