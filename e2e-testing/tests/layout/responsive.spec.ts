import { test } from "@fixture/test";

// One scenario (NFR-RESP-01), one test per viewport width; every width checks the same key pages.
const WIDTHS = [
  { device: "phone", width: 375, height: 812 },
  { device: "tablet", width: 768, height: 1024 },
  { device: "desktop", width: 1280, height: 800 },
];

test.describe("Responsive layout", () => {
  for (const { device, width, height } of WIDTHS) {
    test(`XC-07: at ${width} px (${device}) the home, catalogue, cart and sign-in pages have no horizontal scroll`, async ({
      unauthorizedApp: { home, catalogue, cart, signIn },
      page,
    }) => {
      await page.setViewportSize({ width, height });

      for (const view of [home, catalogue, cart, signIn]) {
        await view.open();
        await view.expectNoHorizontalScroll();
      }
    });
  }
});
