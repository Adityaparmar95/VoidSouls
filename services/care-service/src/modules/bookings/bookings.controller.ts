import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Controller("bookings")
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("studentId") studentId?: string) {
    return this.bookingsService.findAll(studentId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateBookingDto) {
    return this.bookingsService.create(dto);
  }

  @Post(":id/cancel")
  @UseGuards(AuthGuard)
  cancel(@Param("id") id: string) {
    return this.bookingsService.cancel(id);
  }
}
