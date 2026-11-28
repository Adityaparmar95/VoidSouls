import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(institutionId?: string) {
    return this.prisma.event.findMany({
      where: institutionId ? { institutionId } : {},
      orderBy: { startsAt: "asc" },
    });
  }

  create(data: any) {
    return this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        location: data.location,
        institutionId: data.institutionId,
        organizerId: data.organizerId,
      },
    });
  }
}
