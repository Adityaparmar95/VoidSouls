import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ConsentService {
  constructor(private readonly prisma: PrismaService) {}

  createShare(data: any) {
    return this.prisma.consentShare.create({
      data: {
        userId: data.userId,
        counsellorId: data.counsellorId,
        bookingId: data.bookingId,
        moodCheckIns: data.moodCheckIns || [],
        reflections: data.reflections || [],
        expiresAt: new Date(data.expiresAt),
      },
    });
  }

  revoke(id: string) {
    return this.prisma.consentShare.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }
}
