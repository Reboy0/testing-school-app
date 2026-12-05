import { faker } from "@faker-js/faker";
import type { RegisterInput } from "@school/shared";
import { TEST_EMAIL_DOMAIN } from "#constants";

/** A unique address per call, so parallel tests never collide on the unique email column. */
export function uniqueEmail(label = "user"): string {
  return `${label}-${faker.string.alphanumeric(12).toLowerCase()}@${TEST_EMAIL_DOMAIN}`;
}

/** A unique password that satisfies every registration rule (AUTH-01). */
export function strongPassword(): string {
  return `Pw${faker.string.alphanumeric(10)}1a`;
}

/** A unique, valid registration. Every suite builds its users from this. */
export function buildUserInput(overrides: Partial<RegisterInput> = {}): RegisterInput {
  return {
    email: uniqueEmail(),
    name: faker.person.firstName(),
    password: strongPassword(),
    ...overrides,
  };
}
