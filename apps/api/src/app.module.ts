import { Module } from "@nestjs/common";
import { AppController } from "@src/app.controller";
import { AuthModule } from "@src/auth/auth.module";
import { CartModule } from "@src/cart/cart.module";
import { CatalogModule } from "@src/catalog/catalog.module";
import { PrismaModule } from "@src/prisma/prisma.module";
import { ReportsModule } from "@src/reports/reports.module";
import { UsersModule } from "@src/users/users.module";

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, CatalogModule, CartModule, ReportsModule],
  controllers: [AppController],
})
export class AppModule {}
