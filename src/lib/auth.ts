import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const MEMBER_COOKIE = "member_session";
const ADMIN_COOKIE = "admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET 환경변수가 설정되어 있지 않습니다.");
  }
  return new TextEncoder().encode(secret);
}

export type MemberSessionPayload = {
  memberId: string;
  name: string;
  email: string;
  isAdmin: boolean;
};

async function sign(payload: Record<string, unknown>) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

async function setCookie(name: string, token: string) {
  const store = await cookies();
  store.set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

// ---------- Member session (individual login) ----------

export async function createMemberSession(payload: MemberSessionPayload) {
  await setCookie(MEMBER_COOKIE, await sign({ ...payload }));
}

export async function destroyMemberSession() {
  const store = await cookies();
  store.delete(MEMBER_COOKIE);
}

export async function getMemberSession(): Promise<MemberSessionPayload | null> {
  const store = await cookies();
  const token = store.get(MEMBER_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.memberId === "string" &&
      typeof payload.name === "string" &&
      typeof payload.email === "string"
    ) {
      return {
        memberId: payload.memberId,
        name: payload.name,
        email: payload.email,
        isAdmin: payload.isAdmin === true,
      };
    }
    return null;
  } catch {
    return null;
  }
}

// ---------- Admin session (shared password, used only for account provisioning) ----------

export async function createAdminSession() {
  await setCookie(ADMIN_COOKIE, await sign({ role: "admin" }));
}

export async function destroyAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function requireAdminSession(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}
