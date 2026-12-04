import { randomUUID } from "node:crypto";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "@src/auth/auth.service";
import { UsersService, type UserProfile } from "@src/users/users.service";
import { getService } from "@test/api/setup/app";
import { registerCleanup } from "@test/api/state/cleanup";
import { deleteUser } from "@test/api/state/sql/users.sql";

export const DEFAULT_PASSWORD = "Password123!";

export interface TestUser extends UserProfile {
  password: string;
}

/** A unique address per call, so parallel tests never collide on the unique email column. */
export const uniqueEmail = (label = "user"): string => `${label}-${randomUUID()}@example.test`;

/** Registers a user through AuthService.register, exactly as sign-up does, and deletes it after the test. */
export async function createUser(overrides: { email?: string; name?: string; password?: string } = {}): Promise<TestUser> {
  const password = overrides.password ?? DEFAULT_PASSWORD;
  const { id } = await getService(AuthService).register({
    email: overrides.email ?? uniqueEmail(),
    name: overrides.name ?? "Test User",
    password,
  });
  registerCleanup(`user ${id}`, () => deleteUser(id));
  return { ...(await findUser(id)), password };
}

export const findUser = (id: string): Promise<UserProfile> => getService(UsersService).getProfile(id);

/** An access token signed the way AuthService signs one at sign-in ({ sub, role }), without an HTTP sign-in. */
export const issueToken = (user: Pick<UserProfile, "id" | "role">): Promise<string> =>
  getService(JwtService).signAsync({ sub: user.id, role: user.role });
