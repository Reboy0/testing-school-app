import { SEEDED_CATEGORY_WITH_TWO_PAGES } from "@school/test-data";
import { test } from "@fixture/test";
import { expectedProductNames } from "@utils/catalogue";

const books = SEEDED_CATEGORY_WITH_TWO_PAGES;

test.describe("Catalogue filters", () => {
  // Known defect: with a category set, the API ignores the search term (category=furniture&q=table returns all
  // furniture). The API alone (`q=table`) searches correctly.
  test.fail("SEARCH-07: a search term and a category together show exactly the products that match both", async ({
    unauthorizedApp: { catalogue },
    api,
  }) => {
    // The oracle comes from the unfiltered catalogue, filtered here by the spec's rules (CAT-02, CAT-03, CAT-05).
    const expected = await expectedProductNames(
      api,
      (p) => p.name.toLowerCase().includes("table") && p.categories.some((c) => c.slug === "furniture"),
    );

    await catalogue.open();
    await catalogue.filterByCategory("Furniture", "furniture");
    await catalogue.search("TABLE");

    await catalogue.expectShownProducts(expected);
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
