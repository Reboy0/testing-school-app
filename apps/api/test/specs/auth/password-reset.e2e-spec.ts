import { TestApp, createTestApp } from "@test/fixture/app";
import { createUser } from "@test/fixture/seed";
import { clearMail } from "@test/utils/mail";

describe("password reset", () => {
  let app: TestApp;
  beforeAll(async () => { app = await createTestApp(); });
  afterAll(() => app.close());
  beforeEach(async () => {
    await clearMail();
    await app.prisma.user.deleteMany();
    await createUser(app.prisma, { id: "usr_sam", email: "sam@example.com", password: "Password123!" });
  });

  it("PWD-021: accepts a forgot-password request for a known address", async () => {
    await app.api.request({ method: "POST", url: "/auth/forgot-password" }).send({ email: "sam@example.com" }).expect(202);
    expect(await app.prisma.passwordResetToken.count()).toBe(1);
  });

  it("PWD-022: answers 202 for an unknown address without creating a token", async () => {
    await app.api.request({ method: "POST", url: "/auth/forgot-password" }).send({ email: "nobody@example.com" }).expect(202);
    expect(await app.prisma.passwordResetToken.count()).toBe(0);
  });

  it("PWD-023: resets the password with a valid token", async () => {
    const token = await app.state.issueResetToken("sam@example.com");

    await app.api
      .request({ method: "POST", url: "/auth/reset-password" })
      .send({ token, password: "BrandNewPass1" })
      .expect(204);
    await app.api
      .request({ method: "POST", url: "/auth/login" })
      .send({ email: "sam@example.com", password: "BrandNewPass1" })
      .expect(200);
  });

  it("PWD-024: rejects a token that was never issued", async () => {
    await app.api
      .request({ method: "POST", url: "/auth/reset-password" })
      .send({ token: "0".repeat(64), password: "BrandNewPass1" })
      .expect(400);
  });
});
