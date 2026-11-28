import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  getDashboard(institutionId?: string) {
    return this.prisma.institutionalDashboard.findFirst({
      where: institutionId ? { institutionId } : undefined,
      orderBy: { generatedAt: "desc" },
    });
  }
}
