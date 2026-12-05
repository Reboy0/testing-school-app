import { describe, expect, it } from "vitest";
import { PAGE_SIZE, pageSlice, totalPages } from "@src/common/pagination";

describe("totalPages", () => {
  // Known defect: Math.round(25 / 12) is 2, so the 25th product is on no reachable page.
  it.fails("SORT-03: N. 25 matching products need 3 pages, so the 25th is still reachable", () => {
    expect(totalPages(25, PAGE_SIZE)).toBe(3);
  });
});

describe("pageSlice", () => {
  it("SORT-04: page 2 holds products 13 to 24 at 12 a page", () => {
    const items = Array.from({ length: 30 }, (_, i) => i + 1);

    expect(pageSlice(items, 2, PAGE_SIZE)).toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
  });
});
