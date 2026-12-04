import { faker } from "@faker-js/faker";
import type { RegisterInput } from "@api/index";

/** A unique, valid registration (AUTH-01: 10+ characters with upper case, lower case and a digit). */
export function buildUserInput(overrides: Partial<RegisterInput> = {}): RegisterInput {
  return {
    email: `e2e-${faker.string.alphanumeric(10).toLowerCase()}@example.test`,
    name: faker.person.firstName(),
    password: `Pw${faker.string.alphanumeric(10)}1a`,
    ...overrides,
  };
}
