import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, decodeSessionCookie } from "@/lib/auth";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { SessionUser } from "@/types";

/**
 * Resolves the currently signed-in user across both Supabase Auth (cloud)
 * and the local signed-cookie fallback.
 */
export async function getServerSession(): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (!error && user && user.email) {
        const metaName =
          typeof user.user_metadata?.name === "string" && user.user_metadata.name.trim()
            ? user.user_metadata.name.trim()
            : user.email.split("@")[0] || "Soul";
        return {
          userId: user.id,
          name: metaName,
          email: user.email,
          signedInAt: user.last_sign_in_at || user.created_at || new Date().toISOString(),
        };
      }
    } catch {
      // Fall through to null if Supabase session cannot be read
    }
    return null;
  }

  const cookieStore = await cookies();
  return decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}
