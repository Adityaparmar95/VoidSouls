import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(circleId?: string) {
    return this.prisma.post.findMany({
      where: circleId ? { circleId, moderationStatus: "approved" } : {},
      include: { author: true, circle: true },
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: any, userId?: string) {
    return this.prisma.post.create({
      data: {
        circleId: data.circleId,
        authorId: data.authorId || userId,
        authorAlias: data.authorAlias,
        content: data.content,
        isPseudonymous: data.isPseudonymous ?? true,
        moderationStatus: "pending",
      },
    });
  }

  moderate(id: string, status: string) {
    return this.prisma.post.update({
      where: { id },
      data: { moderationStatus: status },
    });
  }
}
