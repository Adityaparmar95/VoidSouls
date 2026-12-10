import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  SESSION_COOKIE_NAME,
  OWNER_EMAIL,
  decodeSessionCookie,
  encodeSessionCookie,
  hashPassword,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import {
  findAccount,
  recordAuthEvent,
  registerAccount,
  updateAccountLogin,
} from "@/lib/store";
import type { RegisteredAccount, SessionUser } from "@/types";

const authSchema = z.object({
  mode: z.enum(["login", "signup"]),
  name: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().min(2, "Enter your name (at least 2 characters).").max(80).optional()
  ),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
}

async function notifyOwner(event: { eventType: "login" | "signup"; name: string; email: string }) {
  const recipient = process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { dispatched: false, note: `Email alerts are not configured. Set RESEND_API_KEY to send alerts to ${recipient}.` };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "VoidSouls <onboarding@resend.dev>",
        to: [recipient],
        subject: `VoidSouls ${event.eventType}: ${event.name}`,
        html: `<p>A visitor ${event.eventType === "signup" ? "created an account" : "signed in"}.</p><p>Name: ${escapeHtml(event.name)}<br>Email: ${escapeHtml(event.email)}<br>Time: ${new Date().toISOString()}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return { dispatched: true, note: `Email alert sent to ${recipient}.` };
  } catch {
    // Keep sign-in available even if an optional mail provider is unavailable.
  }
  return { dispatched: false, note: `Email delivery failed. Check the mail provider setup for ${recipient}.` };
}

export const dynamic = "force-dynamic";

function requestUsesHttps(request: Request): boolean {
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  return forwardedProtocol === "https" || new URL(request.url).protocol === "https:";
}

export async function GET() {
  const cookieStore = await cookies();
  const session = decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  return NextResponse.json({
    success: true,
    session,
  });
}

export async function POST(request: Request) {
  try {
    const parsed = authSchema.safeParse(await request.json());
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return NextResponse.json(
        { success: false, error: firstIssue || "Check your details and try again." },
        { status: 400 }
      );
    }
    const { mode } = parsed.data;
    let account: RegisteredAccount;
    let notifyResult: { dispatched: boolean; note: string } | null = null;

      const email = normalizeEmail(parsed.data.email ?? "");
      const password = parsed.data.password ?? "";
      if (!email || password.length < 8) {
        return NextResponse.json({ success: false, error: "Enter your email and a password with at least 8 characters." }, { status: 400 });
      }

      if (mode === "signup") {
        if (!parsed.data.name) return NextResponse.json({ success: false, error: "Enter your name to create an account." }, { status: 400 });
        const created = registerAccount({ name: parsed.data.name, email, passwordHash: await hashPassword(password) });
        if (!created) return NextResponse.json({ success: false, error: "An account already exists for this email. Sign in instead." }, { status: 409 });
        account = created;
      } else {
        const existing = findAccount(email);
        if (!existing || !(await verifyPassword(password, existing.passwordHash))) {
          return NextResponse.json({ success: false, error: "Email or password is incorrect." }, { status: 401 });
        }
        const updated = updateAccountLogin(email);
        if (!updated) return NextResponse.json({ success: false, error: "Could not sign in. Please try again." }, { status: 500 });
        account = updated;
      }
      notifyResult = await notifyOwner({ eventType: mode, name: account.name, email: account.email });
      recordAuthEvent({ eventType: mode, userName: account.name, userEmail: account.email, emailDispatched: notifyResult.dispatched, deliveryNote: notifyResult.note });

    const session: SessionUser = { userId: account.userId, name: account.name, email: account.email, signedInAt: new Date().toISOString() };
    const response = NextResponse.json({ success: true, session, alert: notifyResult });
    response.cookies.set(SESSION_COOKIE_NAME, encodeSessionCookie(session), {
      httpOnly: true,
      secure: requestUsesHttps(request),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return response;
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ success: false, error: "Request body must be valid JSON." }, { status: 400 });
    if (error instanceof Error && error.message.includes("SESSION_SECRET")) {
      return NextResponse.json({ success: false, error: "Server configuration missing SESSION_SECRET." }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: "Authentication is temporarily unavailable." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, secure: requestUsesHttps(request), sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
