import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const COOKIE_NAME = "nv_admin_session";

export type UserRole = "ADMIN" | "EDITOR" | "AUTHOR" | "SEO_SPECIALIST";

const VALID_ROLES: UserRole[] = ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"];

function isValidRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.includes(value as UserRole);
}

// ─── Environment Secrets (NO hardcoded defaults) ────────────────
export function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

export function getMasterAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email && email.length > 0 ? email : null;
}

function getMasterAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password && password.length > 0 ? password : null;
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = sha256Buffer(a);
  const bufB = sha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

function computePasswordTag(password: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`env-admin-pw:${password}`)
    .digest("hex")
    .slice(0, 24);
}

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
    const expectedBuf = Buffer.from(hash, "hex");
    const actualBuf = Buffer.from(verifyHash, "hex");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
}

// ─── Authentication & User Verification ────────────────────────
export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  username?: string;
  role: UserRole;
  isSystemRoot?: boolean;
}

export async function verifyCredentials(
  loginIdentifier: string,
  passInput: string
): Promise<AuthenticatedUser | null> {
  // Refuse authentication completely if AUTH_SECRET is not configured
  if (!getAuthSecret()) {
    return null;
  }

  const cleanInput = loginIdentifier.trim().toLowerCase();
  const cleanPass = passInput.trim();
  if (!cleanInput || !cleanPass) return null;

  // 1. Check Database Users (via Email OR Username)
  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanInput },
          { username: cleanInput },
        ],
      },
    });

    if (user) {
      if (!user.isActive) return null;
      if (!verifyPassword(cleanPass, user.passwordHash)) return null;
      return {
        id: user.id,
        name: user.name || user.username || user.email.split("@")[0],
        email: user.email,
        username: user.username || undefined,
        role: isValidRole(user.role) ? user.role : "AUTHOR",
      };
    }
  } catch (err) {
    console.warn("[Auth DB Check Notice]:", err);
    // Fail closed when database cannot be verified
    return null;
  }

  // 2. Check configured Master Admin credentials ONLY if both env vars are explicitly set
  const masterEmail = getMasterAdminEmail();
  const masterPassword = getMasterAdminPassword();
  if (
    masterEmail &&
    masterPassword &&
    safeEqualStrings(cleanInput, masterEmail) &&
    safeEqualStrings(cleanPass, masterPassword)
  ) {
    return {
      id: 0,
      name: "Master Administrator",
      email: masterEmail,
      username: "admin",
      role: "ADMIN",
      isSystemRoot: true,
    };
  }

  return null;
}

// ─── Session Token Handling ─────────────────────────────────────
interface SessionPayload {
  kind: "db" | "env";
  uid: number;
  email: string;
  pwTag?: string;
  iat: number;
}

export function generateSessionToken(user: AuthenticatedUser): string {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }

  const isEnvAdmin = user.id === 0 && user.isSystemRoot === true;
  const masterPassword = getMasterAdminPassword();

  const payloadObj: SessionPayload = {
    kind: isEnvAdmin ? "env" : "db",
    uid: user.id,
    email: user.email.toLowerCase().trim(),
    ...(isEnvAdmin && masterPassword
      ? { pwTag: computePasswordTag(masterPassword, secret) }
      : {}),
    iat: Date.now(),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("hex");

  return `${encodedPayload}.${signature}`;
}

function parseAndVerifySignature(token: string | undefined | null): SessionPayload | null {
  const secret = getAuthSecret();
  if (!secret || !token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  try {
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(encodedPayload)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "hex");
    const expectedBuf = Buffer.from(expectedSignature, "hex");
    if (sigBuf.length !== expectedBuf.length || sigBuf.length === 0) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    if (
      (decoded.kind !== "db" && decoded.kind !== "env") ||
      typeof decoded.uid !== "number" ||
      typeof decoded.email !== "string" ||
      typeof decoded.iat !== "number"
    ) {
      return null;
    }

    const tokenAge = Math.abs(Date.now() - decoded.iat);
    // Token valid for 7 days
    if (isNaN(tokenAge) || tokenAge > 7 * 24 * 60 * 60 * 1000) {
      return null;
    }

    return decoded as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(req?: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    const secret = getAuthSecret();
    if (!secret) return null;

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
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value;
    }

    const payload = parseAndVerifySignature(token);
    if (!payload) return null;

    // Always verify live user existence, active status, and CURRENT role against PostgreSQL
    if (payload.kind === "db") {
      if (!Number.isInteger(payload.uid) || payload.uid <= 0) return null;

      const dbUser = await prisma.user.findUnique({
        where: { id: payload.uid },
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          role: true,
          isActive: true,
        },
      });

      if (!dbUser || !dbUser.isActive) return null;
      if (dbUser.email.toLowerCase().trim() !== payload.email.toLowerCase().trim()) {
        return null;
      }

      return {
        id: dbUser.id,
        name: dbUser.name || dbUser.username || dbUser.email.split("@")[0],
        email: dbUser.email,
        username: dbUser.username || undefined,
        role: isValidRole(dbUser.role) ? dbUser.role : "AUTHOR",
      };
    }

    // Env Master Admin session: require env vars still configured & password tag still matches,
    // and check database status so disabled DB accounts or changed roles take effect immediately.
    const masterEmail = getMasterAdminEmail();
    const masterPassword = getMasterAdminPassword();
    if (!masterEmail || !masterPassword || !payload.pwTag) return null;
    if (!safeEqualStrings(payload.email, masterEmail)) return null;
    if (!safeEqualStrings(payload.pwTag, computePasswordTag(masterPassword, secret))) {
      return null;
    }

    const dbAccount = await prisma.user.findUnique({
      where: { email: masterEmail },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (dbAccount) {
      if (!dbAccount.isActive) return null;
      return {
        id: dbAccount.id,
        name: dbAccount.name || dbAccount.username || dbAccount.email.split("@")[0],
        email: dbAccount.email,
        username: dbAccount.username || undefined,
        role: isValidRole(dbAccount.role) ? dbAccount.role : "AUTHOR",
      };
    }

    return {
      id: 0,
      name: "Master Administrator",
      email: masterEmail,
      username: "admin",
      role: "ADMIN",
      isSystemRoot: true,
    };
  } catch (error) {
    console.error("getSessionUser verification error:", error);
    return null;
  }
}

export async function isAuthenticated(req?: NextRequest): Promise<boolean> {
  const user = await getSessionUser(req);
  return user !== null;
}

export async function requireAdminAuth(
  req: NextRequest,
  allowedRoles?: UserRole[]
): Promise<{ user: AuthenticatedUser; response?: never } | { user?: never; response: NextResponse }> {
  const user = await getSessionUser(req);
  if (!user) {
    return {
      response: NextResponse.json(
        { error: "غير مصرح - يرجى تسجيل الدخول" },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return {
      response: NextResponse.json(
        { error: "ليس لديك صلاحية لتنفيذ هذا الإجراء" },
        { status: 403 }
      ),
    };
  }

  return { user };
}
