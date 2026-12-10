import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, decodeSessionCookie } from "@/lib/auth";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { SessionUser } from "@/types";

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
        const metaAlias =
          typeof user.user_metadata?.alias === "string" && user.user_metadata.alias.trim()
            ? user.user_metadata.alias.trim()
            : undefined;
        return {
          userId: user.id,
          name: metaName,
          email: user.email,
          alias: metaAlias,
          signedInAt: user.last_sign_in_at || user.created_at || new Date().toISOString(),
        };
      }
    } catch {
      // Ignore invalid/missing Supabase session
    }
    return null;
  }

  const cookieStore = await cookies();
  return decodeSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}
