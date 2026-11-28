import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { QueueService } from "./queue.service";

@Controller("moderator-queue")
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("moderatorId") moderatorId?: string) {
    return this.queueService.findAll(moderatorId);
  }

  @Post(":id/assign")
  @UseGuards(AuthGuard)
  assign(@Param("id") id: string, @Body() body: { moderatorId: string }) {
    return this.queueService.assign(id, body.moderatorId);
  }

  @Post(":id/resolve")
  @UseGuards(AuthGuard)
  resolve(@Param("id") id: string, @Body() body: { resolution: string }) {
    return this.queueService.resolve(id, body.resolution);
  }
}
