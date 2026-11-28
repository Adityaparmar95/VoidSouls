import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../../common/guards/auth.guard";
import { PostsService } from "./posts.service";
import { CreatePostDto } from "./dto/create-post.dto";

@Controller("posts")
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query("circleId") circleId?: string) {
    return this.postsService.findAll(circleId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreatePostDto, @Query("userId") userId?: string) {
    return this.postsService.create(dto, userId);
  }

  @Post(":id/moderate")
  @UseGuards(AuthGuard)
  moderate(@Param("id") id: string, @Body() body: { status: string }) {
    return this.postsService.moderate(id, body.status);
  }
}
