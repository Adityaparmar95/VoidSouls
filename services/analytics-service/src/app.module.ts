import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configuration } from "./config/configuration";
import { envValidation } from "./config/env.validation";
import { TrendsModule } from "./modules/trends/trends.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      expandVariables: true,
      validate: envValidation,
    }),
    TrendsModule,
    DashboardModule,
  ],
})
export class AppModule {}
