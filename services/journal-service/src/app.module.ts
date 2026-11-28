import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configuration } from "./config/configuration";
import { envValidation } from "./config/env.validation";
import { CheckInsModule } from "./modules/check-ins/check-ins.module";
import { ReflectionsModule } from "./modules/reflections/reflections.module";
import { ConsentModule } from "./modules/consent/consent.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      expandVariables: true,
      validate: envValidation,
    }),
    CheckInsModule,
    ReflectionsModule,
    ConsentModule,
  ],
})
export class AppModule {}
