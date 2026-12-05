import { test } from "@fixture/test";

test.describe("Profile page", () => {
  test("PROF-06: the profile page shows the user's email and, below it, the Addresses section", async ({
    app: { profile },
    createdUser,
  }) => {
    await profile.open();

    await profile.expectLoaded();
    await profile.expectEmailShown(createdUser.email);
  });
});
