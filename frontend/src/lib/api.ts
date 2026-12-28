import "server-only";
import { CORRELATION_HEADER } from "./correlation";
import type { Paged, Resource } from "./types";

type ApiOptions = RequestInit & { token?: string; correlationId?: string };

/** Calls the booking API from the server. The base URL never reaches the browser. */
export function apiFetch(path: string, { token, correlationId, ...init }: ApiOptions = {}) {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error("API_BASE_URL is not set");

  const headers = new Headers(init.headers);
  if (init.body) headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (correlationId) headers.set(CORRELATION_HEADER, correlationId);
  return fetch(new URL(path, base), { ...init, headers });
}

export async function getResources(
  params: { page?: number; limit?: number; q?: string },
  init?: ApiOptions,
): Promise<Paged<Resource>> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.q) query.set("q", params.q);
  const res = await apiFetch(`/api/v1/resources?${query}`, init);
  if (!res.ok) throw new Error(`Could not load equipment (API returned ${res.status})`);
  return res.json();
}

/** Returns null when the API says the equipment does not exist. */
export async function getResource(id: string, init?: ApiOptions): Promise<Resource | null> {
  const res = await apiFetch(`/api/v1/resources/${encodeURIComponent(id)}`, init);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load equipment (API returned ${res.status})`);
  return res.json();
}
