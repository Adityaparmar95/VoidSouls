import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CrisisService } from "./crisis.service";

@Controller("crisis")
export class CrisisController {
  constructor(private readonly crisisService: CrisisService) {}

  @Get("resources")
  @UseGuards(AuthGuard)
  resources(@Query("region") region?: string) {
    return this.crisisService.getResources(region);
  }

  @Post("escalate")
  @UseGuards(AuthGuard)
  escalate(@Body() body: any) {
    return this.crisisService.escalate(body);
  }
}
