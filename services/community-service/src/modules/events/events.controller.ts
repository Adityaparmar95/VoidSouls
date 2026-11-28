import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { EventsService } from "./events.service";

@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("institutionId") institutionId?: string) {
    return this.eventsService.findAll(institutionId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() body: any) {
    return this.eventsService.create(body);
  }
}
