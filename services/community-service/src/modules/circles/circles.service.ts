import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class CirclesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(institutionId?: string) {
    return this.prisma.circle.findMany({
      where: institutionId ? { institutionId } : undefined,
      include: { _count: { select: { memberships: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: any, userId?: string) {
    return this.prisma.circle.create({
      data: {
        name: data.name,
        description: data.description,
        topic: data.topic,
        isStudentLed: data.isStudentLed ?? true,
        isPrivate: data.isPrivate ?? false,
        institutionId: data.institutionId,
      },
    });
  }

  join(circleId: string, userId: string) {
    return this.prisma.circleMembership.create({
      data: { circleId, userId },
    });
  }
}
