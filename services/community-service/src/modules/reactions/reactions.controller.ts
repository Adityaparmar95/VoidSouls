import {
  Controller,
  Post,
  Body,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { ReactionsService } from "./reactions.service";

@Controller("reactions")
export class ReactionsController {
  constructor(private readonly reactionsService: ReactionsService) {}

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() body: any) {
    return this.reactionsService.create(body);
  }
}
