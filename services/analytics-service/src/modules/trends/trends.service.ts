import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class TrendsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(institutionId?: string, metric?: string, period?: string) {
    return this.prisma.campusTrend.findMany({
      where: {
        ...(institutionId ? { institutionId } : {}),
        ...(metric ? { metric } : {}),
        ...(period ? { period } : {}),
        anonymized: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }
}
