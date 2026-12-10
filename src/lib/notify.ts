import { OWNER_EMAIL } from "@/lib/auth";

export const CREATOR_EMAILS = new Set([
  "mr.aditya9893@gmail.com",
  "adityaparmar.9995@gmail.com",
  OWNER_EMAIL.toLowerCase(),
]);

export function isCreatorEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  return CREATOR_EMAILS.has(email.trim().toLowerCase());
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] ?? char);
}

export async function sendOwnerNotificationEmail(params: {
  subject: string;
  heading: string;
  fields: Array<{ label: string; value: string }>;
}): Promise<{ dispatched: boolean; note: string }> {
  const recipient = process.env.OWNER_NOTIFY_EMAIL || OWNER_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      dispatched: false,
      note: `Saved in cloud log. Set RESEND_API_KEY to also email ${recipient}.`,
    };
  }

  const rowsHtml = params.fields
    .map(
      (f) =>
        `<p><strong>${escapeHtml(f.label)}:</strong> ${escapeHtml(f.value)}</p>`
    )
    .join("");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "VoidSouls <onboarding@resend.dev>",
        to: [recipient],
        subject: params.subject,
        html: `<p>${escapeHtml(params.heading)}</p>${rowsHtml}<p><strong>Time:</strong> ${new Date().toISOString()}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      return { dispatched: true, note: `Email alert sent to ${recipient}.` };
    }
  } catch {
    // Keep app operations reliable even if external mail provider is unreachable.
  }

  return {
    dispatched: false,
    note: `Email delivery failed. Check the mail provider setup for ${recipient}.`,
  };
}
