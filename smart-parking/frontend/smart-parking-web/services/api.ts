const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("user");
  if (!user) return null;
  try { return JSON.parse(user).token ?? null; } catch { return null; }
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ── Auth ────────────────────────────────────────────────────────
export async function login(email: string, password: string) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

// ── Auth: register ───────────────────────────────────────────────────────
export async function register(name: string, email: string, password: string, role?: string) {
  const res = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });
  if (!res.ok) throw new Error("Register failed");
  return res.json();
}

// ── Parks & Spots ────────────────────────────────────────────────
export async function getParks() {
  const res = await fetch(`${API}/parks`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading parks");
  return res.json();
}

export async function getSpots() {
  const res = await fetch(`${API}/spots`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading spots");
  return res.json();
}

// ── Tickets ──────────────────────────────────────────────────────
export async function getMyTickets(page = 0, size = 20) {
  const res = await fetch(`${API}/tickets/my?page=${page}&size=${size}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading tickets");
  return res.json();
}

export async function getAllTickets(status?: string, page = 0, size = 20) {
  const query = status
    ? `?status=${status}&page=${page}&size=${size}`
    : `?page=${page}&size=${size}`;
  const res = await fetch(`${API}/tickets${query}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading tickets");
  return res.json();
}

export async function getTicket(id: number) {
  const res = await fetch(`${API}/tickets/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading ticket");
  return res.json();
}

export async function createTicket(data: {
  subject: string;
  description: string;
  priority: string; 
}) {
  const res = await fetch(`${API}/tickets`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error creating ticket");
  return res.json();
}

export async function getTicketMessages(ticketId: number) {
  const res = await fetch(`${API}/tickets/${ticketId}/messages`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading messages");
  return res.json();
}

export async function sendTicketMessage(ticketId: number, message: string) {
  const res = await fetch(`${API}/tickets/${ticketId}/messages`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error("Error sending message");
  return res.json();
}

export async function updateTicketStatus(ticketId: number, status: string) {
  const res = await fetch(`${API}/tickets/${ticketId}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Error updating status");
  return res.json();
}

export async function updateTicketPriority(ticketId: number, priority: string) {
  const res = await fetch(`${API}/tickets/${ticketId}/priority`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ priority }),
  });
  if (!res.ok) throw new Error("Error updating priority");
  return res.json();
}

// ── Sensors & Spot History ─────────────────────────────────────
export async function getSensors() {
  const res = await fetch(`${API}/api/sensors`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading sensors");
  return res.json();
}

export async function getSensor(id: number) {
  const res = await fetch(`${API}/api/sensors/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Error loading sensor");
  return res.json();
}

export async function updateSensorStatus(id: number, status: string) {
  const res = await fetch(`${API}/api/sensors/${id}/status?status=${encodeURIComponent(status)}`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error updating sensor status");
  const updated = await res.json();
  // notify other windows/components that a sensor changed
  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sensor:update", { detail: updated }));
    }
  } catch (e) {
    // ignore
  }
  return updated;
}

export async function getSpotOccupancyHistory(spotId: number, page = 0, size = 100) {
  const res = await fetch(`${API}/spots/${spotId}/occupancy-history?page=${page}&size=${size}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading spot history");
  return res.json();
}

export async function getSpaceOccupancyHistory(spaceId: number, page = 0, size = 100) {
  const res = await fetch(`${API}/api/spaces/${spaceId}/occupancy-history?page=${page}&size=${size}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading space history");
  return res.json();
}

// ── Client-side spot manual unavailable flag (persisted in localStorage)
export function setSpotManualUnavailable(spotId: number, value: boolean) {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(`spot_unavailable_${spotId}`, JSON.stringify(!!value));
    // dispatch storage event to notify other tabs/components
    try {
      window.dispatchEvent(new StorageEvent("storage", { key: `spot_unavailable_${spotId}`, newValue: JSON.stringify(!!value) }));
    } catch (e) {
      // Some browsers restrict StorageEvent construction; ignore and fall back to custom event
    }
    // dispatch custom event for same-tab listeners
    try {
      window.dispatchEvent(new CustomEvent("spot:update", { detail: { spaceId: spotId, manualUnavailable: !!value } }));
    } catch (e) {
      // ignore
    }
    return true;
  } catch (e) {
    console.error("Failed to set manual unavailable", e);
    return false;
  }
}

export function getSpotManualUnavailable(spotId: number) {
  if (typeof window === "undefined") return false;
  try {
    const v = localStorage.getItem(`spot_unavailable_${spotId}`);
    return v ? JSON.parse(v) : false;
  } catch (e) {
    return false;
  }
}
// ── Notifications ────────────────────────────────────────────────
export async function getNotifications(page = 0, size = 20) {
  const res = await fetch(`${API}/api/notifications?page=${page}&size=${size}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading notifications");
  return res.json();
}

export async function getUnreadCount() {
  const res = await fetch(`${API}/api/notifications/unread-count`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading unread count");
  return res.json();
}

export async function markNotificationRead(id: number) {
  const res = await fetch(`${API}/api/notifications/${id}/read`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error marking notification read");
  return res.json();
}

export async function markAllNotificationsRead() {
  const res = await fetch(`${API}/api/notifications/read-all`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error marking all read");
  return res.json();
}

// ── Reservations ────────────────────────────────────────────────
export async function getMyReservations(page = 0, size = 20) {
  const res = await fetch(`${API}/reservations/my?page=${page}&size=${size}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Error loading reservations");
  return res.json();
}

export async function getActiveReservation() {
  const res = await fetch(`${API}/reservations/active`, {
    headers: authHeaders(),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Error loading active reservation");
  return res.json();
}

export async function createReservation(spaceId: number) {
  const res = await fetch(`${API}/reservations`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ spaceId }),
  });
  if (!res.ok) throw new Error("Error creating reservation");
  return res.json();
}