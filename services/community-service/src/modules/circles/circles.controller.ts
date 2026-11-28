import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CirclesService } from "./circles.service";
import { CreateCircleDto } from "./dto/create-circle.dto";
import { JoinCircleDto } from "./dto/join-circle.dto";

@Controller("circles")
export class CirclesController {
  constructor(private readonly circlesService: CirclesService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("institutionId") institutionId?: string) {
    return this.circlesService.findAll(institutionId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateCircleDto, @Query("userId") userId?: string) {
    return this.circlesService.create(dto, userId);
  }

  @Post(":id/join")
  @UseGuards(AuthGuard)
  join(@Body() dto: JoinCircleDto) {
    return this.circlesService.join(dto.circleId, dto.userId);
  }
}
