import { handleAuthLogout } from "@/lib/auth-handlers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleAuthLogout(request);
}

export async function DELETE(request: Request) {
  return handleAuthLogout(request);
}
