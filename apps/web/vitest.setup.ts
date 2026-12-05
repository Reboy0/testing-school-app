import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { installApiMock } from "#test/api-mock";

installApiMock(); // starts MSW; fails a test that sent a request no mockApi() answers

// Framework runtime jsdom cannot run: the Next.js router. Tests assert navigation on #test/router.
vi.mock("next/navigation", async () => {
  const { router } = await import("#test/router");
  return { useRouter: () => router, usePathname: () => "/", useSearchParams: () => new URLSearchParams() };
});

// A browser API jsdom lacks. The tests' operating system prefers the light colour scheme.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  if (typeof document === "undefined") return; // a spec in the node environment
  localStorage.clear();
  document.cookie.split("; ").forEach((c) => (document.cookie = `${c.split("=")[0]}=; path=/; max-age=0`));
});
