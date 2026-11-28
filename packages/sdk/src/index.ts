export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function mindspaceFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`MindSpace API error: ${res.status}`);
  }
  return res;
}

export const mindspaceApi = {
  checkIns: {
    create: async (body: unknown) => {
      const res = await mindspaceFetch("/api/v1/check-ins", {
        method: "POST",
        body: JSON.stringify(body),
      });
      return res.json();
    },
    list: async () => {
      const res = await mindspaceFetch("/api/v1/check-ins");
      return res.json();
    },
  },
  circles: {
    list: async () => {
      const res = await mindspaceFetch("/api/v1/circles");
      return res.json();
    },
    join: async (circleId: string) => {
      const res = await mindspaceFetch(`/api/v1/circles/${circleId}/join`, {
        method: "POST",
      });
      return res.json();
    },
  },
  bookings: {
    list: async () => {
      const res = await mindspaceFetch("/api/v1/bookings");
      return res.json();
    },
    create: async (body: unknown) => {
      const res = await mindspaceFetch("/api/v1/bookings", {
        method: "POST",
        body: JSON.stringify(body),
      });
      return res.json();
    },
  },
};
