import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { ReflectionsService } from "./reflections.service";
import { CreateReflectionDto } from "./dto/create-reflection.dto";

@Controller("reflections")
export class ReflectionsController {
  constructor(private readonly reflectionsService: ReflectionsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("userId") userId?: string) {
    return this.reflectionsService.findAll(userId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateReflectionDto, @Query("userId") userId?: string) {
    return this.reflectionsService.create(dto, userId);
  }
}
