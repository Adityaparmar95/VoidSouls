import { handleAuthMe } from "@/lib/auth-handlers";

export const dynamic = "force-dynamic";

export async function GET() {
  return handleAuthMe();
}
