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
import { isCreatorEmail, sendOwnerNotificationEmail } from "@/lib/notify";
import {
  createSupabaseAdminClient,
  getSupabaseConfig,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import {
  fetchAuthEvents,
  findAccount,
  recordAuthEventRecord,
  registerAccount,
  updateAccountLogin,
} from "@/lib/store";
import type { RegisteredAccount, SessionUser } from "@/types";

const ALIAS_DOMAIN = "alias.voidsouls.app";

export function resolveIdentifier(rawInput: string): {
  email: string;
  alias?: string;
  isAlias: boolean;
} {
  const trimmed = rawInput.trim().toLowerCase();
  if (trimmed.includes("@")) {
    return { email: normalizeEmail(trimmed), isAlias: false };
  }
  const cleanAlias = trimmed.replace(/[^a-z0-9._-]/g, "");
  return {
    email: `${cleanAlias}@${ALIAS_DOMAIN}`,
    alias: cleanAlias,
    isAlias: true,
  };
}

export const signupBodySchema = z.object({
  name: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().min(2, "Enter your display name or alias (at least 2 characters).").max(80).optional()
  ),
  identifier: z.string().trim().min(3).max(254).optional(),
  email: z.string().trim().min(3).max(254).optional(),
  alias: z.string().trim().min(3).max(40).optional(),
  password: z.string().min(6, "Passcode/password must be at least 6 characters.").max(128),
});

export const loginBodySchema = z.object({
  identifier: z.string().trim().min(3).max(254).optional(),
  email: z.string().trim().min(3).max(254).optional(),
  alias: z.string().trim().min(3).max(40).optional(),
  password: z.string().min(6, "Passcode/password must be at least 6 characters.").max(128),
});

function validateIdentifier(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter an anonymous alias or email address.";
  if (v.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      return "Enter a valid email address or an alias without '@'.";
    }
    return null;
  }
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(v)) {
    return "Alias must be 3–32 characters using letters, numbers, dots, underscores, or hyphens.";
  }
  return null;
}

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
            // Applied onto NextResponse below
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

async function notifyOwner(event: { eventType: "login" | "signup"; name: string; email: string }) {
  return sendOwnerNotificationEmail({
    subject: `VoidSouls ${event.eventType}: ${event.name}`,
    heading: `A visitor ${event.eventType === "signup" ? "created an account" : "signed in"} on VoidSouls.`,
    fields: [
      { label: "Name / Alias", value: event.name },
      { label: "Identifier", value: event.email },
    ],
  });
}

export async function handleAuthMe() {
  const session = await getServerSession();
  const canViewCreatorInbox = isCreatorEmail(session?.email);
  const events = canViewCreatorInbox ? await fetchAuthEvents() : undefined;
  return NextResponse.json({
    success: true,
    session,
    canViewCreatorInbox,
    events,
    provider: isSupabaseConfigured() ? "supabase" : "local",
  });
}

export async function handleAuthSignup(request: Request, rawBody?: unknown) {
  try {
    const body = rawBody ?? (await request.json());
    const parsed = signupBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Check your details and try again." },
        { status: 400 }
      );
    }

    const rawId = parsed.data.identifier || parsed.data.alias || parsed.data.email || "";
    const idError = validateIdentifier(rawId);
    if (idError) {
      return NextResponse.json({ success: false, error: idError }, { status: 400 });
    }

    const { email, alias, isAlias } = resolveIdentifier(rawId);
    const displayName = (parsed.data.name || alias || email.split("@")[0] || "Soul").trim();
    const password = parsed.data.password;

    if (isSupabaseConfigured()) {
      const { supabase, applyCookies } = await createRouteSupabaseClient();
      const admin = createSupabaseAdminClient();
      let adminHandled = false;

      if (admin) {
        const { error: createErr } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name: displayName, alias: alias ?? null, is_alias: isAlias },
        });
        if (createErr) {
          const msg = createErr.message.toLowerCase();
          if (msg.includes("invalid api key") || msg.includes("invalid jwt")) {
            console.warn("SUPABASE_SERVICE_ROLE_KEY rejected; falling back to standard signUp.");
          } else if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
            return NextResponse.json(
              { success: false, error: "This alias or email is already taken. Sign in instead." },
              { status: 409 }
            );
          } else {
            return NextResponse.json({ success: false, error: createErr.message }, { status: 400 });
          }
        } else {
          adminHandled = true;
        }
      }

      if (adminHandled) {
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
        await supabase.from("auth_events").insert({
          event_type: "signup",
          user_name: displayName,
          user_email: email,
          notify_recipient: process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL,
          email_dispatched: notifyResult.dispatched,
          delivery_note: notifyResult.note,
        });

        const session: SessionUser = {
          userId: signInData.user.id,
          name: displayName,
          email,
          alias,
          signedInAt: new Date().toISOString(),
        };
        return applyCookies(
          NextResponse.json({ success: true, provider: "supabase", session, alert: notifyResult })
        );
      }

      const origin = new URL(request.url).origin;
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: displayName, alias: alias ?? null, is_alias: isAlias },
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });

      if (signUpErr) {
        const msg = signUpErr.message.toLowerCase();
        if (msg.includes("already") || msg.includes("registered")) {
          return NextResponse.json(
            { success: false, error: "This alias or email is already registered. Sign in instead." },
            { status: 409 }
          );
        }
        if (msg.includes("rate limit") || signUpErr.status === 429 || signUpErr.code === "over_email_send_rate_limit") {
          return NextResponse.json(
            {
              success: false,
              error:
                "Supabase confirmation-email limit was reached. Disable 'Confirm email' in Supabase Auth → Providers → Email or configure a valid SUPABASE_SERVICE_ROLE_KEY.",
            },
            { status: 429 }
          );
        }
        return NextResponse.json({ success: false, error: signUpErr.message }, { status: 400 });
      }

      if (signUpData.user && Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0) {
        return NextResponse.json(
          { success: false, error: "This alias or email is already registered. Sign in instead." },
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
          alias,
          signedInAt: new Date().toISOString(),
        };
        return applyCookies(
          NextResponse.json({ success: true, provider: "supabase", session, alert: notifyResult })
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

    // Local fallback
    const created = registerAccount({
      name: displayName,
      email,
      passwordHash: await hashPassword(password),
    });
    if (!created) {
      return NextResponse.json(
        { success: false, error: "This alias or email is already registered. Sign in instead." },
        { status: 409 }
      );
    }
    const notifyResult = await notifyOwner({ eventType: "signup", name: created.name, email: created.email });
    await recordAuthEventRecord({
      eventType: "signup",
      userName: created.name,
      userEmail: created.email,
      emailDispatched: notifyResult.dispatched,
      deliveryNote: notifyResult.note,
    });

    const session: SessionUser = {
      userId: created.userId,
      name: created.name,
      email: created.email,
      alias,
      signedInAt: new Date().toISOString(),
    };
    const response = NextResponse.json({ success: true, provider: "local", session, alert: notifyResult });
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
      return NextResponse.json({ success: false, error: "Request body must be valid JSON." }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: "Signup is temporarily unavailable." }, { status: 500 });
  }
}

export async function handleAuthLogin(request: Request, rawBody?: unknown) {
  try {
    const body = rawBody ?? (await request.json());
    const parsed = loginBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Check your details and try again." },
        { status: 400 }
      );
    }

    const rawId = parsed.data.identifier || parsed.data.alias || parsed.data.email || "";
    const idError = validateIdentifier(rawId);
    if (idError) {
      return NextResponse.json({ success: false, error: idError }, { status: 400 });
    }

    const { email, alias } = resolveIdentifier(rawId);
    const password = parsed.data.password;

    if (isSupabaseConfigured()) {
      const { supabase, applyCookies } = await createRouteSupabaseClient();
      const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (loginErr || !loginData.user) {
        const msg = (loginErr?.message || "").toLowerCase();
        if (msg.includes("email not confirmed")) {
          return NextResponse.json(
            { success: false, error: "Please confirm your email address from your inbox first, then sign in." },
            { status: 403 }
          );
        }
        return NextResponse.json(
          { success: false, error: "Alias/email or passcode is incorrect." },
          { status: 401 }
        );
      }

      const resolvedName =
        typeof loginData.user.user_metadata?.name === "string" &&
        loginData.user.user_metadata.name.trim()
          ? loginData.user.user_metadata.name.trim()
          : alias || email.split("@")[0] || "Soul";
      const resolvedAlias =
        typeof loginData.user.user_metadata?.alias === "string"
          ? loginData.user.user_metadata.alias
          : alias;

      const notifyResult = await notifyOwner({ eventType: "login", name: resolvedName, email });
      await supabase.from("auth_events").insert({
        event_type: "login",
        user_name: resolvedName,
        user_email: email,
        notify_recipient: process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL,
        email_dispatched: notifyResult.dispatched,
        delivery_note: notifyResult.note,
      });

      const session: SessionUser = {
        userId: loginData.user.id,
        name: resolvedName,
        email,
        alias: resolvedAlias,
        signedInAt: new Date().toISOString(),
      };
      return applyCookies(
        NextResponse.json({ success: true, provider: "supabase", session, alert: notifyResult })
      );
    }

    const existing = findAccount(email);
    if (!existing || !(await verifyPassword(password, existing.passwordHash))) {
      return NextResponse.json(
        { success: false, error: "Alias/email or passcode is incorrect." },
        { status: 401 }
      );
    }
    const updated: RegisteredAccount | null = updateAccountLogin(email);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Could not sign in." }, { status: 500 });
    }

    const notifyResult = await notifyOwner({ eventType: "login", name: updated.name, email: updated.email });
    await recordAuthEventRecord({
      eventType: "login",
      userName: updated.name,
      userEmail: updated.email,
      emailDispatched: notifyResult.dispatched,
      deliveryNote: notifyResult.note,
    });

    const session: SessionUser = {
      userId: updated.userId,
      name: updated.name,
      email: updated.email,
      alias,
      signedInAt: new Date().toISOString(),
    };
    const response = NextResponse.json({ success: true, provider: "local", session, alert: notifyResult });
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
      return NextResponse.json({ success: false, error: "Request body must be valid JSON." }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: "Authentication is temporarily unavailable." }, { status: 500 });
  }
}

export async function handleAuthLogout(request: Request) {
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
