import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configuration } from "./config/configuration";
import { envValidation } from "./config/env.validation";
import { CounsellorsModule } from "./modules/counsellors/counsellors.module";
import { BookingsModule } from "./modules/bookings/bookings.module";
import { CrisisModule } from "./modules/crisis/crisis.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      expandVariables: true,
      validate: envValidation,
    }),
    CounsellorsModule,
    BookingsModule,
    CrisisModule,
  ],
})
export class AppModule {}
