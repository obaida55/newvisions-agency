import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const MASTER_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@newvisions-agency.com").toLowerCase().trim();
const MASTER_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "NewVision@2026";
const AUTH_SECRET = process.env.AUTH_SECRET || "newvision-secret-key-2026-secure-production-agency";

export const COOKIE_NAME = "nv_admin_session";

// ─── Brute-Force Protection Rate Limiter (In-Memory) ───────────
interface LoginAttempt {
  count: number;
  blockedUntil: number;
}
const loginAttempts = new Map<string, LoginAttempt>();
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export function checkRateLimit(key: string): { allowed: boolean; waitMinutes?: number } {
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (!record) return { allowed: true };

  if (record.blockedUntil > now) {
    const remainingMs = record.blockedUntil - now;
    return { allowed: false, waitMinutes: Math.ceil(remainingMs / (60 * 1000)) };
  }

  // Block period has passed, reset counter
  if (record.blockedUntil > 0 && record.blockedUntil <= now) {
    loginAttempts.delete(key);
    return { allowed: true };
  }

  return { allowed: true };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const record = loginAttempts.get(key) || { count: 0, blockedUntil: 0 };
  record.count += 1;

  if (record.count >= MAX_ATTEMPTS) {
    record.blockedUntil = now + BLOCK_DURATION_MS;
  }
  loginAttempts.set(key, record);
}

export function resetFailedLogin(key: string): void {
  loginAttempts.delete(key);
}

// ─── Password Hashing & Verification (PBKDF2 SHA-512) ───────────
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  try {
    const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(verifyHash, "hex"));
  } catch {
    return false;
  }
}

// ─── Authentication & User Verification ────────────────────────
export interface AuthenticatedUser {
  id?: number;
  name: string;
  email: string;
  username?: string;
  role: "ADMIN" | "EDITOR" | "AUTHOR" | "SEO_SPECIALIST";
}

export async function verifyCredentials(
  loginIdentifier: string,
  passInput: string
): Promise<AuthenticatedUser | null> {
  const cleanInput = loginIdentifier.trim().toLowerCase();
  const cleanPass = passInput.trim();

  // 1. Check Master Admin Credentials (fallback & root recovery)
  if (
    (cleanInput === MASTER_ADMIN_EMAIL ||
      cleanInput === "admin" ||
      cleanInput === "admin@newvisions.agency") &&
    cleanPass === MASTER_ADMIN_PASSWORD
  ) {
    return {
      id: 0,
      name: "Master Administrator",
      email: MASTER_ADMIN_EMAIL,
      username: "admin",
      role: "ADMIN",
    };
  }

  // 2. Check Database Users (via Email OR Username)
  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanInput },
          { username: cleanInput },
        ],
      },
    });

    if (user && user.isActive && verifyPassword(cleanPass, user.passwordHash)) {
      return {
        id: user.id,
        name: user.name || user.username || user.email.split("@")[0],
        email: user.email,
        username: user.username || undefined,
        role: (user.role as any) || "ADMIN",
      };
    }
  } catch (err) {
    console.warn("[Auth DB Check Notice]:", err);
  }

  return null;
}

// ─── Session Token Handling ─────────────────────────────────────
export function generateSessionToken(user: AuthenticatedUser): string {
  const timestamp = Date.now().toString();
  const payload = `${user.email}:${user.role}:${timestamp}`;
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${signature}`;
}

export function parseAndValidateToken(token: string | undefined | null): AuthenticatedUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  try {
    const payload = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const [email, role, timestampStr] = payload.split(":");
    if (!email || !timestampStr) return null;

    const expectedSignature = crypto
      .createHmac("sha256", AUTH_SECRET)
      .update(payload)
      .digest("hex");

    if (signature !== expectedSignature) return null;

    const timestamp = parseInt(timestampStr, 10);
    const tokenAge = Math.abs(Date.now() - timestamp);
    // Token valid for 7 days
    if (isNaN(tokenAge) || tokenAge > 7 * 24 * 60 * 60 * 1000) {
      return null;
    }

    return {
      name: email.split("@")[0],
      email,
      role: (role as any) || "ADMIN",
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(req?: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    let token: string | undefined | null;

    if (req) {
      token = req.cookies.get(COOKIE_NAME)?.value;
      if (!token) {
        const authHeader = req.headers.get("authorization");
        if (authHeader && authHeader.startsWith("Bearer ")) {
          token = authHeader.substring(7);
        }
      }
    }

    if (!token) {
      try {
        const cookieStore = await cookies();
        token = cookieStore.get(COOKIE_NAME)?.value;
      } catch {
        // Fallback for non-request contexts
      }
    }

    return parseAndValidateToken(token);
  } catch (error) {
    console.error("getSessionUser error:", error);
    return null;
  }
}

export async function isAuthenticated(req?: NextRequest): Promise<boolean> {
  const user = await getSessionUser(req);
  return user !== null;
}
