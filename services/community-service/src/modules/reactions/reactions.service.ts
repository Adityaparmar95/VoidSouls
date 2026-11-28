import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ReactionsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: any) {
    return this.prisma.reaction.create({
      data: {
        postId: data.postId,
        userId: data.userId,
        type: data.type,
      },
    });
  }
}
