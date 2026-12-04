import { expect, test } from "@fixture/test";

test.describe("Sign in", () => {
  // Known defect: LoginForm always navigates to "/" and ignores ?returnTo= (apps/web/components/LoginForm.tsx).
  test.fail("LOGIN-05: after signing in from a page that required it, the user is back on that page", async ({
    unauthorizedApp: { profile, signIn },
    createdUser,
    page,
  }) => {
    await profile.open();
    await signIn.expectLoaded();
    await expect(page).toHaveURL(/returnTo=%2Fprofile/);

    await signIn.signInAndExpectAccepted(createdUser.email, createdUser.password);

    await profile.expectLoaded();
  });
});
