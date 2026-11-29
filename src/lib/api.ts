const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

async function request(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(`${API_BASE}${input}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res;
}

export const api = {
  health: () => request("/api/health").then((r) => r.json()),
  getCheckIns: (userId?: string) => {
    const url = userId ? `/api/check-ins?userId=${encodeURIComponent(userId)}` : "/api/check-ins";
    return request(url).then((r) => r.json());
  },
  createCheckIn: (body: any) =>
    request("/api/check-ins", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),
  getCircles: () => request("/api/circles").then((r) => r.json()),
  createCircle: (body: any) =>
    request("/api/circles", {
      method: "POST",
      body: JSON.stringify(body),
    }).then((r) => r.json()),
  joinCircle: (circleId: string) =>
    request("/api/circles/join", {
      method: "PUT",
      body: JSON.stringify({ circleId }),
    }).then((r) => r.json()),
  getCare: () => request("/api/care").then((r) => r.json()),
};
