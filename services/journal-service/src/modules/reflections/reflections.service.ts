import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ReflectionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId?: string) {
    return this.prisma.reflection.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: any, userId?: string) {
    return this.prisma.reflection.create({
      data: {
        userId: data.userId || userId,
        title: data.title,
        content: data.content,
        moodTags: data.moodTags || [],
        isEncrypted: data.isEncrypted ?? true,
      },
    });
  }
}
