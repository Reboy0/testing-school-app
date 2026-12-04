import { test } from "@fixture/test";
import { Tag } from "@tags";

test.describe("Home page", () => {
  test("HP-01: a visitor is told what the app is and offered links to sign in and register", { tag: Tag.Smoke }, async ({
    unauthorizedApp: { home },
  }) => {
    await home.open();

    await home.expectVisitorIntro();
    await home.expectSignedOutHeader();
  });

  test("HP-02: a signed-in user is greeted by name and offered a link to their profile", async ({
    app: { home },
    createdUser,
  }) => {
    await home.open();

    await home.expectGreeting(createdUser.name);
    await home.expectSignedInHeader(createdUser.name);
  });
});
