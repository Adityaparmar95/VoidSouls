import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CheckInsService } from "./check-ins.service";
import { CreateCheckInDto } from "./dto/create-check-in.dto";

@Controller("check-ins")
export class CheckInsController {
  constructor(private readonly checkInsService: CheckInsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("userId") userId?: string, @Query("limit") limit?: string) {
    return this.checkInsService.findAll(userId, limit ? Number(limit) : 30);
  }

  @Get("latest")
  @UseGuards(AuthGuard)
  findLatest(@Query("userId") userId?: string) {
    return this.checkInsService.findLatest(userId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateCheckInDto, @Query("userId") userId?: string) {
    return this.checkInsService.create(dto, userId);
  }

  @Get("stats")
  @UseGuards(AuthGuard)
  stats(@Query("userId") userId?: string, @Query("days") days?: string) {
    return this.checkInsService.stats(userId, days ? Number(days) : 7);
  }
}
