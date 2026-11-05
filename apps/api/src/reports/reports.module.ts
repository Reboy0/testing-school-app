import { Module } from "@nestjs/common";
import { AuthModule } from "@src/auth/auth.module";
import { ReportsController } from "@src/reports/reports.controller";
import { ReportsService } from "@src/reports/reports.service";

@Module({
  // For JwtAuthGuard and the JwtService it depends on.
  imports: [AuthModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
