import { describe, test } from "#test/test";

describe("SiteHeader", () => {
  test("LOGIN-07: a signed-in user sees their name linking to the profile and a sign-out button, not sign-in or register", async ({
    signedIn: { profile, session },
    siteHeader,
  }) => {
    siteHeader.render();

    await siteHeader.expectSignedInAs(profile.name);
    siteHeader.expectSessionRequestedOnce(session);
  });

  test("LOGIN-08: a visitor sees links to sign in and register, and neither a name nor a way to sign out", async ({
    visitor,
    siteHeader,
  }) => {
    void visitor; // the session answers 401
    siteHeader.render();

    await siteHeader.expectSignedOut();
  });
});
