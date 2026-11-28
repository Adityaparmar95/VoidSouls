import { Injectable } from "@nestjs/common";

@Injectable()
export class CrisisService {
  private resources: Record<string, any[]> = {
    in: [
      { name: "Tele-MANAS", number: "14416", available: "24/7" },
      { name: "Vandrevala Foundation", number: "1860-2662-345", available: "24/7" },
      { name: "iCall", number: "9152987821", available: "24/7" },
    ],
    us: [
      { name: "988 Suicide & Crisis Lifeline", number: "988", available: "24/7" },
      { name: "Crisis Text Line", number: "Text HOME to 741741", available: "24/7" },
    ],
    uk: [
      { name: "Samaritans", number: "116 123", available: "24/7" },
      { name: "NHS Mental Health Helpline", number: "111", available: "24/7" },
    ],
  };

  getResources(region = "global") {
    return this.resources[region] || this.resources.in;
  }

  async escalate(data: any) {
    return {
      escalated: true,
      caseId: data.caseId || require("crypto").randomUUID(),
      studentId: data.studentId,
      region: data.region,
      escalatedAt: new Date().toISOString(),
      slaMinutes: 5,
      resources: this.getResources(data.region),
    };
  }
}
