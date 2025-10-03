import type { WorkDTO, WorksListResponse } from "@shared/api";

const API_BASES = ["/api", "/.netlify/functions/api"] as const;

async function apiFetch(path: string, init?: RequestInit) {
  let lastErr: any = null;
  for (const base of API_BASES) {
    try {
      const res = await fetch(`${base}${path}`, init);
      if (res.ok || res.status === 404) return res;
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("Fallo de red");
}

export async function fetchWorks(): Promise<WorkDTO[]> {
  const res = await apiFetch("/works");
  if (!res.ok) throw new Error("Error al cargar obras");
  const data: WorksListResponse = await res.json();
  return data.items;
}

export async function fetchWorkBySlug(slug: string): Promise<WorkDTO | null> {
  const res = await apiFetch(`/works/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Error al cargar obra");
  const data = await res.json();
  return data.item as WorkDTO;
}

export async function deleteWork(id: string, adminSecret: string): Promise<void> {
  const res = await apiFetch(`/works/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { "x-admin-secret": adminSecret },
  });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const data = await res.clone().json();
      msg = (data && (data.error || data.message)) || msg;
    } catch {
      try { msg = await res.text(); } catch {}
    }
    throw new Error(msg || "Error al eliminar obra");
  }
}

export async function createWork(fd: FormData, adminSecret: string) {
  const res = await apiFetch(`/works`, {
    method: "POST",
    headers: { "x-admin-secret": adminSecret },
    body: fd,
  });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try {
      const data = await res.clone().json();
      msg = (data && (data.error || data.message)) || msg;
    } catch {
      try { msg = await res.text(); } catch {}
    }
    throw new Error(msg || "Error al crear obra");
  }
  return res.json();
}
