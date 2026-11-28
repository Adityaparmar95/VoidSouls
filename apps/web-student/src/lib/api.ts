const API_BASE_URL = "";

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Circles
  getCircles: () => request<any[]>("/api/circles"),
  getCircle: (id: string) => request<any>(`/api/circles/${id}`),
  createCircle: (data: any) =>
    request<any>("/api/circles", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  joinCircle: (circleId: string, userId: string) =>
    request<any>(`/api/circles/${circleId}/join`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),
  leaveCircle: (circleId: string, userId: string) =>
    request<any>(`/api/circles/${circleId}/leave`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),
  isCircleMember: (circleId: string, userId: string) =>
    request<{ isMember: boolean }>(
      `/api/circles/${circleId}/members/${userId}`,
    ),

  // Check-ins
  createCheckIn: (data: any) =>
    request<any>("/api/check-ins", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getCheckInsByUser: (userId: string, limit?: number) => {
    const url = limit
      ? `/api/check-ins?userId=${userId}&limit=${limit}`
      : `/api/check-ins?userId=${userId}`;
    return request<any[]>(url);
  },
  getLatestCheckIn: (userId: string) =>
    request<any>(`/api/check-ins/latest?userId=${userId}`),
  getMoodStats: (userId: string, days?: number) => {
    const url = days
      ? `/api/check-ins/stats?userId=${userId}&days=${days}`
      : `/api/check-ins/stats?userId=${userId}`;
    return request<any>(url);
  },
  deleteCheckIn: (id: string, userId: string) =>
    request<any>(`/api/check-ins/${id}?userId=${userId}`, {
      method: "DELETE",
    }),

  // Health
  health: () => request<{ status: string }>("/api/health"),
};
