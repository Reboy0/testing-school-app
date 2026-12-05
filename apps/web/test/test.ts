import userEvent, { type UserEvent } from "@testing-library/user-event";
import { profileDto, type ProfileDto } from "@school/test-data";
import { test as base } from "vitest";
import type { SentRequest } from "#test/api-mock";
import { RegisterFormObject } from "#test/components/register-form";
import { SiteHeaderObject } from "#test/components/site-header";
import { mockCart, mockSession } from "#test/fixtures";

interface ComponentFixtures {
  /** A userEvent session: type, click, tab as a person would. */
  user: UserEvent;
  /** Nobody is signed in: GET /users/me answers 401 and the cart is empty. */
  visitor: void;
  /** Dana is signed in: GET /users/me answers her profile and the cart is empty. `session` records that request. */
  signedIn: { profile: ProfileDto; session: { requests: SentRequest[] } };
  /** The register form, rendered for a signed-out visitor, with its fields and actions. */
  registerForm: RegisterFormObject;
  /** The site header, rendered by `siteHeader.render()` once the test's session fixture is in place. */
  siteHeader: SiteHeaderObject;
}

/**
 * The frontend suite's `test`. A fixture runs only for a test that takes it, so a test's parameters say what it
 * starts from: `test('…', async ({ visitor, user }) => …)`. The requests a fixture answers are faked with MSW like any
 * other (test/api-mock.ts).
 */
export const test = base.extend<ComponentFixtures>({
  user: async ({}, use) => {
    await use(userEvent.setup());
  },
  visitor: async ({}, use) => {
    mockSession();
    mockCart();
    await use(undefined);
  },
  signedIn: async ({}, use) => {
    const profile = profileDto({ name: "Dana" });
    const session = mockSession(profile);
    mockCart();
    await use({ profile, session });
  },
  registerForm: async ({ visitor, user }, use) => {
    void visitor; // registering is what a signed-out visitor does
    await use(new RegisterFormObject(user));
  },
  siteHeader: async ({}, use) => {
    await use(new SiteHeaderObject());
  },
});

export { describe, expect } from "vitest";
