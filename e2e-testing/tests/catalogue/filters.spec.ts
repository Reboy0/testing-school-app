import { SEEDED_CATEGORY_WITH_TWO_PAGES } from "@school/test-data";
import { expect, test } from "@fixture/test";
import { listAllProducts } from "@utils/catalogue";

const books = SEEDED_CATEGORY_WITH_TWO_PAGES;

test.describe("Catalogue filters", () => {
  // Known defect: with a category set, the API ignores the search term (category=furniture&q=table returns all
  // furniture). The API alone (`q=table`) searches correctly.
  test.fail("SEARCH-07: a search term and a category together show exactly the products that match both", async ({
    unauthorizedApp: { catalogue },
    api,
  }) => {
    // The oracle comes from the unfiltered catalogue, filtered here by the spec's rules (CAT-02, CAT-03, CAT-05).
    const expected = (await listAllProducts(api))
      .filter((p) => p.name.toLowerCase().includes("table") && p.categories.some((c) => c.slug === "furniture"))
      .map((p) => p.name)
      .sort();
    expect(expected.length, "the seed has furniture whose name contains 'table'").toBeGreaterThan(0);

    await catalogue.open();
    await catalogue.filterByCategory("Furniture", "furniture");
    await catalogue.search("TABLE");

    // The response is in; the list re-renders right after it, so the shown names are polled until they settle.
    await expect.poll(async () => (await catalogue.shownProductNames()).sort()).toEqual(expected);
  });

  // Known defect: Catalogue keeps its page when the filters change (apps/web/components/Catalogue.tsx).
  test.fail("SEARCH-08: choosing a category while on page 2 shows page 1 of that category", async ({
    unauthorizedApp: { catalogue },
  }) => {
    await catalogue.open();
    await catalogue.goToNextPage();
    await catalogue.expectPage(2);

    await catalogue.filterByCategory(books.name, books.slug);

    await catalogue.expectPage(1);
  });
});
