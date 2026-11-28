import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class CounsellorsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(institutionId?: string) {
    return this.prisma.counsellor.findMany({
      where: institutionId ? { institutionId, isAvailable: true } : { isAvailable: true },
      orderBy: { name: "asc" },
    });
  }

  getAvailability(counsellorId?: string) {
    return this.prisma.availabilitySlot.findMany({
      where: counsellorId ? { counsellorId, isBooked: false } : { isBooked: false },
      orderBy: { startsAt: "asc" },
    });
  }

  create(data: any) {
    return this.prisma.counsellor.create({
      data: {
        userId: data.userId,
        name: data.name,
        title: data.title,
        specialties: data.specialties || [],
        bio: data.bio,
        isAvailable: data.isAvailable ?? true,
        institutionId: data.institutionId,
      },
    });
  }
}
