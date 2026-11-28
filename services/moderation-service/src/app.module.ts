import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configuration } from "./config/configuration";
import { envValidation } from "./config/env.validation";
import { ModerationModule } from "./modules/moderation/moderation.module";
import { QueueModule } from "./modules/queue/queue.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      expandVariables: true,
      validate: envValidation,
    }),
    ModerationModule,
    QueueModule,
  ],
})
export class AppModule {}
