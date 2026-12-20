// Thin fetch wrapper for admin API routes.
// Auth is via HttpOnly session cookie (set by server on login).
// Client tracks auth state via a lightweight sessionStorage flag.

import type { Telemetry, TelemetryRange } from "@/lib/telemetry-types";
import type { BlogPost, Project, Role, SiteSettings } from "@/types";
import type {
  PublicKeyCredentialRequestOptionsJSON,
  PublicKeyCredentialCreationOptionsJSON,
  AuthenticationResponseJSON,
} from "@simplewebauthn/browser";

export type { BlogPost, Project, Role, SiteSettings };

const AUTH_FLAG = "admin_authenticated";

let memoryFlag = false;

export function setAuthFlag(authenticated: boolean) {
  memoryFlag = authenticated;
  try {
    if (authenticated) sessionStorage.setItem(AUTH_FLAG, "1");
    else sessionStorage.removeItem(AUTH_FLAG);
  } catch {
    // The server cookie still controls access when storage is disabled.
  }
}

const unauthorizedListeners = new Set<() => void>();

/** Calls `listener` when an admin request gets 401 (the session expired or was revoked). Returns the unsubscribe. */
export function onUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/** The server answered 401: clear the flag, and useAuth drops its state, so AdminLayout sends the user to sign-in. */
function signedOut() {
  setAuthFlag(false);
  for (const listener of unauthorizedListeners) listener();
}

export function isAuthenticated(): boolean {
  try {
    return typeof window !== "undefined" && sessionStorage.getItem(AUTH_FLAG) === "1";
  } catch {
    return memoryFlag;
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "AdminPanel",
      ...init?.headers,
    },
  });

  if (res.status === 401) signedOut();

  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(res.status, text);
  }
  return res.json();
}

// --- Content (read-only mirror of the deployed repo content) ---
export const getPosts = () => adminFetch<BlogPost[]>("posts");
export const getProjects = () => adminFetch<Project[]>("projects");
export const getRoles = () => adminFetch<Role[]>("roles");
export const getCategories = () => adminFetch<string[]>("categories");

// --- Telemetry ---
export const getTelemetry = (range: TelemetryRange) => adminFetch<Telemetry>(`telemetry?range=${range}`);

// --- Settings ---
export const getSettings = () => adminFetch<SiteSettings>("settings");

// --- Auth (different base path) ---
export async function logout(): Promise<void> {
  try {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "X-Requested-With": "AdminPanel" },
    });
    if (!res.ok && res.status !== 401) throw new ApiError(res.status, "Sign-out failed");
  } finally {
    signedOut();
  }
}

/** Revoke every admin session, on every device, this one included. Throws ApiError when the server refuses. */
export async function logoutEverywhere(): Promise<void> {
  const res = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "X-Requested-With": "AdminPanel" },
    body: JSON.stringify({ everywhere: true }),
  });
  // A session that has already expired is signed out here too, not shown an error.
  if (res.status === 401) signedOut();
  if (!res.ok) throw new ApiError(res.status, await res.text());
  signedOut();
}

export async function login(password: string): Promise<void> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    // The server explains a refusal (wrong password, rate limit, password login off) in `error`.
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, data?.error ?? "Login failed");
  }
  setAuthFlag(true);
}

// --- Passkey ---

export async function getPasskeyStatus(): Promise<{ hasPasskey: boolean; allowPassword: boolean }> {
  const res = await fetch("/api/auth/passkey/status");
  if (!res.ok) throw new ApiError(res.status, "Failed to get passkey status");
  const status = await res.json();
  if (typeof status?.hasPasskey !== "boolean" || typeof status?.allowPassword !== "boolean") {
    throw new ApiError(502, "Invalid passkey status");
  }
  return status;
}

export async function getPasskeyAuthOptions(): Promise<PublicKeyCredentialRequestOptionsJSON> {
  const res = await fetch("/api/auth/passkey/auth-options");
  if (!res.ok) throw new ApiError(res.status, "Failed to get auth options");
  return res.json() as Promise<PublicKeyCredentialRequestOptionsJSON>;
}

export async function verifyPasskeyAuth(assertion: AuthenticationResponseJSON): Promise<void> {
  const res = await fetch("/api/auth/passkey/auth-verify", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(assertion),
  });
  if (!res.ok) throw new ApiError(res.status, "Passkey verification failed");
  setAuthFlag(true);
}

export async function getPasskeyRegisterOptions(setupToken: string): Promise<PublicKeyCredentialCreationOptionsJSON> {
  const res = await fetch("/api/auth/passkey/register-options", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "AdminPanel" },
    body: JSON.stringify({ setupToken }),
  });
  if (!res.ok) throw new ApiError(res.status, "Failed to get registration options");
  return res.json() as Promise<PublicKeyCredentialCreationOptionsJSON>;
}

export async function verifyPasskeyRegister(
  setupToken: string,
  credential: unknown,
): Promise<{ ok: boolean; credentialID: string }> {
  const res = await fetch("/api/auth/passkey/register-verify", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "AdminPanel" },
    body: JSON.stringify({ setupToken, credential }),
  });
  if (!res.ok) throw new ApiError(res.status, "Registration failed");
  return res.json();
}
