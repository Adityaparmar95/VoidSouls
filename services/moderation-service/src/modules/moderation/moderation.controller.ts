import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { ModerationService } from "./moderation.service";

@Controller("moderation")
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Post("screen")
  @UseGuards(AuthGuard)
  screen(@Body() body: { content: string; type: string }) {
    return this.moderationService.screen(body);
  }

  @Get("queue")
  @UseGuards(AuthGuard)
  queue(@Query("status") status?: string) {
    return this.moderationService.getQueue(status);
  }

  @Post(":id/decision")
  @UseGuards(AuthGuard)
  decision(
    @Body() body: { decision: string; moderatorId: string; reason?: string },
  ) {
    return this.moderationService.recordDecision(body);
  }
}
