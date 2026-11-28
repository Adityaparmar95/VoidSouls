import {
  Controller,
  Post,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { ConsentService } from "./consent.service";

@Controller("consent")
export class ConsentController {
  constructor(private readonly consentService: ConsentService) {}

  @Post("share")
  @UseGuards(AuthGuard)
  share(@Body() body: any) {
    return this.consentService.createShare(body);
  }

  @Post("revoke/:id")
  @UseGuards(AuthGuard)
  revoke(@Query("id") id: string) {
    return this.consentService.revoke(id);
  }
}
