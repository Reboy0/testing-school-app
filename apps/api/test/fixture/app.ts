import { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import { ApiClient } from "@school/common";
import { AppModule } from "@src/app.module";
import { AllExceptionsFilter } from "@src/common/all-exceptions.filter";
import { PrismaService } from "@src/prisma/prisma.service";
import { State } from "@test/arrange/state";

export interface TestApp {
  server: import("http").Server;
  prisma: PrismaService;
  /** HTTP against this app instance, through the shared client. */
  api: ApiClient;
  /** Arrange: builds a case's starting state through the app's services, not HTTP. */
  state: State;
  close(): Promise<void>;
}

/**
 * Builds the Nest application the same way `main.ts` does — same cookie
 * parser middleware, same exception filter — so integration tests exercise
 * exactly what the app does in production. Truncates every table before
 * returning so each suite starts from an empty database.
 */
export async function createTestApp(): Promise<TestApp> {
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());
  await app.init();

  const prisma = app.get(PrismaService);
  await prisma.$executeRawUnsafe(
    `TRUNCATE "User", "RefreshToken", "PasswordResetToken", "Address", "Category", "Product", "ProductCategory", "Cart", "CartLine" RESTART IDENTITY CASCADE`,
  );

  const server = app.getHttpServer();
  return {
    server,
    prisma,
    api: new ApiClient(server),
    state: new State(app),
    async close() {
      await app.close();
      await prisma.$disconnect();
    },
  };
}
