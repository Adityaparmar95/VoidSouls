import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(studentId?: string) {
    return this.prisma.booking.findMany({
      where: studentId ? { studentId } : undefined,
      include: { counsellor: true },
      orderBy: { startsAt: "asc" },
    });
  }

  create(data: any) {
    return this.prisma.booking.create({
      data: {
        studentId: data.studentId,
        counsellorId: data.counsellorId,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        status: "pending",
        consentShareId: data.consentShareId,
        notes: data.notes,
      },
    });
  }

  cancel(id: string) {
    return this.prisma.booking.update({
      where: { id },
      data: { status: "cancelled" },
    });
  }
}
