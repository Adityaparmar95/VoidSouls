import { NextResponse } from "next/server";
import {
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthSignup,
} from "@/lib/auth-handlers";

export const dynamic = "force-dynamic";

export async function GET() {
  return handleAuthMe();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mode = body?.mode;
    if (mode === "signup") {
      return handleAuthSignup(request, body);
    }
    if (mode === "login") {
      return handleAuthLogin(request, body);
    }
    return NextResponse.json(
      { success: false, error: "Invalid auth mode. Expected 'login' or 'signup'." },
      { status: 400 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, error: "Request body must be valid JSON." }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: "Authentication failed." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  return handleAuthLogout(request);
}
