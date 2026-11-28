import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { configuration } from "./config/configuration";
import { envValidation } from "./config/env.validation";
import { CirclesModule } from "./modules/circles/circles.module";
import { PostsModule } from "./modules/posts/posts.module";
import { ReactionsModule } from "./modules/reactions/reactions.module";
import { EventsModule } from "./modules/events/events.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [".env"],
      expandVariables: true,
      validate: envValidation,
    }),
    CirclesModule,
    PostsModule,
    ReactionsModule,
    EventsModule,
  ],
})
export class AppModule {}
