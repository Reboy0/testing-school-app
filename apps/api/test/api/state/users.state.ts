import { JwtService } from "@nestjs/jwt";
import { buildUserInput } from "@school/test-data";
import type { RegisterInput } from "@school/shared";
import { AuthService } from "@src/auth/auth.service";
import { UsersService, type UserProfile } from "@src/users/users.service";
import { getService } from "@test/api/setup/app";
import { registerCleanup } from "@test/api/state/cleanup";
import { deleteUser } from "@test/api/state/sql/users.sql";

export interface TestUser extends UserProfile {
  password: string;
}

/** Registers a user through AuthService.register, exactly as sign-up does, and deletes it after the test. */
export async function createUser(overrides: Partial<RegisterInput> = {}): Promise<TestUser> {
  const input = buildUserInput(overrides);
  const { id } = await getService(AuthService).register(input);
  registerCleanup(`user ${id}`, () => deleteUser(id));
  return { ...(await findUser(id)), password: input.password };
}

export const findUser = (id: string): Promise<UserProfile> => getService(UsersService).getProfile(id);

/** An access token signed the way AuthService signs one at sign-in ({ sub, role }), without an HTTP sign-in. */
export const issueToken = (user: Pick<UserProfile, "id" | "role">): Promise<string> =>
  getService(JwtService).signAsync({ sub: user.id, role: user.role });
