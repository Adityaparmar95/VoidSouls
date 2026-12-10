import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  SESSION_COOKIE_NAME,
  OWNER_EMAIL,
  encodeSessionCookie,
  hashPassword,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import { getServerSession } from "@/lib/session";
import {
  createSupabaseAdminClient,
  getSupabaseConfig,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import {
  findAccount,
  recordAuthEventRecord,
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
  if (!apiKey) {
    return {
      dispatched: false,
      note: `Email alerts are not configured. Set RESEND_API_KEY to send alerts to ${recipient}.`,
    };
  }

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

type CookieMutation = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

async function createRouteSupabaseClient() {
  const { url, anonKey } = getSupabaseConfig();
  const cookieStore = await cookies();
  const pendingCookies: CookieMutation[] = [];

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          pendingCookies.push({ name, value, options });
          try {
            cookieStore.set(name, value, options);
          } catch {
            // Applied explicitly onto NextResponse below
          }
        });
      },
    },
  });

  const applyCookies = (response: NextResponse) => {
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });
    return response;
  };

  return { supabase, applyCookies };
}

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json({
    success: true,
    session,
    provider: isSupabaseConfigured() ? "supabase" : "local",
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
    const email = normalizeEmail(parsed.data.email);
    const password = parsed.data.password;

    // 1. Cloud Backend Path: Supabase Auth
    if (isSupabaseConfigured()) {
      const { supabase, applyCookies } = await createRouteSupabaseClient();
      const admin = createSupabaseAdminClient();

      if (mode === "signup") {
        const displayName = parsed.data.name?.trim() || "";
        if (displayName.length < 2) {
          return NextResponse.json(
            { success: false, error: "Enter your name (at least 2 characters) to create an account." },
            { status: 400 }
          );
        }

        if (admin) {
          const { error: createErr } = await admin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { name: displayName },
          });
          if (createErr) {
            const msg = createErr.message.toLowerCase();
            if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
              return NextResponse.json(
                { success: false, error: "An account already exists for this email. Sign in instead." },
                { status: 409 }
              );
            }
            return NextResponse.json({ success: false, error: createErr.message }, { status: 400 });
          }

          const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInErr || !signInData.user) {
            return NextResponse.json(
              { success: false, error: signInErr?.message || "Account created, please sign in." },
              { status: 400 }
            );
          }

          const notifyResult = await notifyOwner({ eventType: "signup", name: displayName, email });
          await recordAuthEventRecord({
            eventType: "signup",
            userName: displayName,
            userEmail: email,
            emailDispatched: notifyResult.dispatched,
            deliveryNote: notifyResult.note,
          });

          const session: SessionUser = {
            userId: signInData.user.id,
            name: displayName,
            email,
            signedInAt: new Date().toISOString(),
          };
          return applyCookies(
            NextResponse.json({
              success: true,
              provider: "supabase",
              session,
              alert: notifyResult,
            })
          );
        }

        // Standard Supabase client signup (anon key only)
        const origin = new URL(request.url).origin;
        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name: displayName },
            emailRedirectTo: `${origin}/auth/callback`,
          },
        });

        if (signUpErr) {
          const msg = signUpErr.message.toLowerCase();
          if (msg.includes("already") || msg.includes("registered")) {
            return NextResponse.json(
              { success: false, error: "An account already exists for this email. Sign in instead." },
              { status: 409 }
            );
          }
          return NextResponse.json({ success: false, error: signUpErr.message }, { status: 400 });
        }

        if (signUpData.user && Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0) {
          return NextResponse.json(
            { success: false, error: "An account already exists for this email. Sign in instead." },
            { status: 409 }
          );
        }

        const notifyResult = await notifyOwner({ eventType: "signup", name: displayName, email });
        if (signUpData.session && signUpData.user) {
          await supabase.from("auth_events").insert({
            event_type: "signup",
            user_name: displayName,
            user_email: email,
            notify_recipient: process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL,
            email_dispatched: notifyResult.dispatched,
            delivery_note: notifyResult.note,
          });

          const session: SessionUser = {
            userId: signUpData.user.id,
            name: displayName,
            email,
            signedInAt: new Date().toISOString(),
          };
          return applyCookies(
            NextResponse.json({
              success: true,
              provider: "supabase",
              session,
              alert: notifyResult,
            })
          );
        }

        return applyCookies(
          NextResponse.json({
            success: true,
            provider: "supabase",
            needsEmailVerification: true,
            message: "Account created! Check your email inbox to confirm your address, then sign in.",
            alert: notifyResult,
          })
        );
      }

      // Login via Supabase Auth
      const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginErr || !loginData.user) {
        const msg = (loginErr?.message || "").toLowerCase();
        if (msg.includes("email not confirmed")) {
          return NextResponse.json(
            {
              success: false,
              error: "Please confirm your email address from your inbox first, then sign in.",
            },
            { status: 403 }
          );
        }
        return NextResponse.json(
          { success: false, error: "Email or password is incorrect." },
          { status: 401 }
        );
      }

      const resolvedName =
        typeof loginData.user.user_metadata?.name === "string" &&
        loginData.user.user_metadata.name.trim()
          ? loginData.user.user_metadata.name.trim()
          : email.split("@")[0] || "Soul";

      const notifyResult = await notifyOwner({ eventType: "login", name: resolvedName, email });
      if (admin) {
        await recordAuthEventRecord({
          eventType: "login",
          userName: resolvedName,
          userEmail: email,
          emailDispatched: notifyResult.dispatched,
          deliveryNote: notifyResult.note,
        });
      } else {
        await supabase.from("auth_events").insert({
          event_type: "login",
          user_name: resolvedName,
          user_email: email,
          notify_recipient: process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL,
          email_dispatched: notifyResult.dispatched,
          delivery_note: notifyResult.note,
        });
      }

      const session: SessionUser = {
        userId: loginData.user.id,
        name: resolvedName,
        email,
        signedInAt: new Date().toISOString(),
      };
      return applyCookies(
        NextResponse.json({
          success: true,
          provider: "supabase",
          session,
          alert: notifyResult,
        })
      );
    }

    // 2. Local JSON Fallback (when Supabase env vars are not configured)
    let account: RegisteredAccount;
    if (mode === "signup") {
      if (!parsed.data.name) {
        return NextResponse.json(
          { success: false, error: "Enter your name to create an account." },
          { status: 400 }
        );
      }
      const created = registerAccount({
        name: parsed.data.name,
        email,
        passwordHash: await hashPassword(password),
      });
      if (!created) {
        return NextResponse.json(
          { success: false, error: "An account already exists for this email. Sign in instead." },
          { status: 409 }
        );
      }
      account = created;
    } else {
      const existing = findAccount(email);
      if (!existing || !(await verifyPassword(password, existing.passwordHash))) {
        return NextResponse.json(
          { success: false, error: "Email or password is incorrect." },
          { status: 401 }
        );
      }
      const updated = updateAccountLogin(email);
      if (!updated) {
        return NextResponse.json(
          { success: false, error: "Could not sign in. Please try again." },
          { status: 500 }
        );
      }
      account = updated;
    }

    const notifyResult = await notifyOwner({
      eventType: mode,
      name: account.name,
      email: account.email,
    });
    await recordAuthEventRecord({
      eventType: mode,
      userName: account.name,
      userEmail: account.email,
      emailDispatched: notifyResult.dispatched,
      deliveryNote: notifyResult.note,
    });

    const session: SessionUser = {
      userId: account.userId,
      name: account.name,
      email: account.email,
      signedInAt: new Date().toISOString(),
    };
    const response = NextResponse.json({
      success: true,
      provider: "local",
      session,
      alert: notifyResult,
    });
    response.cookies.set(SESSION_COOKIE_NAME, encodeSessionCookie(session), {
      httpOnly: true,
      secure: requestUsesHttps(request),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return response;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message.includes("SESSION_SECRET")) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Configure NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY (or SESSION_SECRET) in environment variables.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Authentication is temporarily unavailable." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (isSupabaseConfigured()) {
    try {
      const { supabase, applyCookies } = await createRouteSupabaseClient();
      await supabase.auth.signOut();
      const response = NextResponse.json({ success: true });
      response.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: requestUsesHttps(request),
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
      return applyCookies(response);
    } catch {
      // Clear local cookie even if Supabase signOut errors
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: requestUsesHttps(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
