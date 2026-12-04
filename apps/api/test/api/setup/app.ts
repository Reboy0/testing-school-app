import type { INestApplication, Type } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ApiClient } from "@school/api-client";
import { AppModule } from "@src/app.module";
import { AllExceptionsFilter } from "@src/common/all-exceptions.filter";
import cookieParser from "cookie-parser";
import { MailService } from "@src/mail/mail.service";

let app: INestApplication | undefined;
const sentResetTokens = new Map<string, string[]>();

/** External services are replaced through DI; everything else is the real app. */
const fakeMail: Pick<MailService, "sendPasswordReset"> = {
  async sendPasswordReset(email: string, token: string) {
    sentResetTokens.set(email, [...(sentResetTokens.get(email) ?? []), token]);
  },
};

export async function bootstrapTestApp(): Promise<void> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue(fakeMail)
    .compile();
  app = moduleRef.createNestApplication({ logger: false });
  // The same HTTP wiring src/main.ts applies (cookies, error format, CORS). The app under test is not changed for the
  // tests, so this mirrors bootstrap() there: keep the two in step when main.ts changes.
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors({ origin: "http://web.test", credentials: true });
  await app.init();
}

export async function closeTestApp(): Promise<void> {
  await app?.close();
  app = undefined;
}

export function getApp(): INestApplication {
  if (!app) throw new Error("Test app is not bootstrapped (see test/api/setup/worker-setup.ts)");
  return app;
}

/** Native methods: any provider of the running app (services, PrismaService, JwtService, ...). */
export function getService<T>(token: Type<T> | string | symbol): T {
  return getApp().get<T>(token as Type<T>);
}

/** A fresh client per test, bound in-process to the app's HTTP server. */
export function createApi(): ApiClient {
  return new ApiClient(getApp().getHttpServer());
}

/** The password-reset tokens the app mailed to this address, oldest first. */
export function getSentResetTokens(email: string): string[] {
  return [...(sentResetTokens.get(email) ?? [])];
}
