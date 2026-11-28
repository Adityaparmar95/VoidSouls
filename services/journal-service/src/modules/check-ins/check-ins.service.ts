import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class CheckInsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId?: string, limit = 30) {
    return this.prisma.moodCheckIn.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  findLatest(userId?: string) {
    return this.prisma.moodCheckIn.findFirst({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: any, userId?: string) {
    return this.prisma.moodCheckIn.create({
      data: {
        userId: data.userId || userId,
        mood: data.mood,
        energy: data.energy,
        context: data.context || [],
        note: data.note,
      },
    });
  }

  stats(userId?: string, days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.moodCheckIn.findMany({
      where: {
        ...(userId ? { userId } : {}),
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: "asc" },
    });
  }
}
