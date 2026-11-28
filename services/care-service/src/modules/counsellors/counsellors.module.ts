import { Module } from "@nestjs/common";
import { CounsellorsController } from "./counsellors.controller";
import { CounsellorsService } from "./counsellors.service";

@Module({
  controllers: [CounsellorsController],
  providers: [CounsellorsService],
  exports: [CounsellorsService],
})
export class CounsellorsModule {}
