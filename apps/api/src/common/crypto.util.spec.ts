import { hashPassword, verifyPassword } from "@src/common/crypto.util";

describe("password hashing", () => {
  it("REG-029: produces a hash that is not the plaintext", async () => {
    const hash = await hashPassword("Password123!");
    expect(hash).not.toContain("Password123!");
  });

  it("REG-030: verifies a correct password", async () => {
    expect(await verifyPassword("Password123!", await hashPassword("Password123!"))).toBe(true);
  });

  it("REG-025 rejects an incorrect password", async () => {
    expect(await verifyPassword("WrongPassword1", await hashPassword("Password123!"))).toBe(false);
  });
});
