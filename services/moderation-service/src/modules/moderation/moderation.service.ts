import { Injectable } from "@nestjs/common";

@Injectable()
export class ModerationService {
  async screen(data: { content: string; type: string }) {
    return {
      id: require("crypto").randomUUID(),
      content: data.content,
      type: data.type,
      isToxic: false,
      toxicityScore: 0.05,
      flagged: false,
      action: "approve",
      screenedAt: new Date().toISOString(),
    };
  }

  async getQueue(status?: string) {
    return [];
  }

  async recordDecision(data: any) {
    return {
      id: require("crypto").randomUUID(),
      ...data,
      decidedAt: new Date().toISOString(),
    };
  }
}
