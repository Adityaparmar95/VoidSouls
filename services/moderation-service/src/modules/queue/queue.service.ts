import { Injectable } from "@nestjs/common";

@Injectable()
export class QueueService {
  findAll(moderatorId?: string) {
    return [];
  }

  assign(id: string, moderatorId: string) {
    return { id, moderatorId, status: "assigned" };
  }

  resolve(id: string, resolution: string) {
    return {
      id,
      resolution,
      status: "resolved",
      resolvedAt: new Date().toISOString(),
    };
  }
}
