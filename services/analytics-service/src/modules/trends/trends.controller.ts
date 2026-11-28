import {
  Controller,
  Get,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { TrendsService } from "./trends.service";

@Controller("trends")
export class TrendsController {
  constructor(private readonly trendsService: TrendsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(
    @Query("institutionId") institutionId?: string,
    @Query("metric") metric?: string,
    @Query("period") period?: string,
  ) {
    return this.trendsService.findAll(institutionId, metric, period);
  }
}
