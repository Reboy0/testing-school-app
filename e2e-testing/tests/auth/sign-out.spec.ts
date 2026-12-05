import { expect, test } from "@fixture/test";
import { Tag } from "@tags";
import { browserRefreshToken, presentRefreshToken } from "@utils/session";

test.describe("Sign out", () => {
  test("LOGIN-06: N. after signing out, the session's refresh token is refused and a reload stays signed out", { tag: Tag.Smoke }, async ({
    app: { home, signIn, profile },
    createdUser,
    page,
  }) => {
    // Signed out from /profile, so the app's own navigation home after sign-out is a real URL change the page object
    // can wait for, and the next navigation cannot race it.
    await profile.open();
    await profile.expectLoaded();
    await profile.expectSignedInHeader(createdUser.name);
    const refreshToken = await browserRefreshToken(page.context());
    expect(refreshToken, "the signed-in browser holds a refresh token").toBeDefined();

    await profile.signOutFromHeader();

    await home.expectLoaded();
    await home.expectSignedOutHeader();
    expect((await presentRefreshToken(page, refreshToken!)).status()).toBe(401);
    await profile.open();
    await signIn.expectLoaded();
  });
});
