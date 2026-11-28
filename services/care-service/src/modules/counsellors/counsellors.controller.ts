import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CounsellorsService } from "./counsellors.service";
import { CreateCounsellorDto } from "./dto/create-counsellor.dto";

@Controller("counsellors")
export class CounsellorsController {
  constructor(private readonly counsellorsService: CounsellorsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("institutionId") institutionId?: string) {
    return this.counsellorsService.findAll(institutionId);
  }

  @Get("availability")
  @UseGuards(AuthGuard)
  availability(@Query("counsellorId") counsellorId?: string) {
    return this.counsellorsService.getAvailability(counsellorId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateCounsellorDto) {
    return this.counsellorsService.create(dto);
  }
}
