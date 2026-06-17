import crypto from "crypto";

const COOKIE_NAME = "mg_admin";

function secret(): string {
  const s = process.env.ADMIN_SECRET;
  if (!s) throw new Error("Missing ADMIN_SECRET");
  return s;
}

function hmac(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createAdminToken(): string {
  const payload = JSON.stringify({ v: 1, iat: Date.now() });
  const sig = hmac(payload);
  return `${Buffer.from(payload).toString("base64url")}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return false;
  let payload: string;
  try {
    payload = Buffer.from(payloadB64, "base64url").toString("utf8");
  } catch {
    return false;
  }
  const expected = hmac(payload);
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function adminCookieName() {
  return COOKIE_NAME;
}

export async function setAdminCookie(jar: {
  set: (
    name: string,
    value: string,
    opts: {
      httpOnly: boolean;
      sameSite: "lax" | "strict" | "none";
      secure: boolean;
      path: string;
      maxAge: number;
    }
  ) => void;
}) {
  const token = createAdminToken();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30d
  });
}

export async function clearAdminCookie(jar: {
  set: (
    name: string,
    value: string,
    opts: {
      httpOnly: boolean;
      sameSite: "lax" | "strict" | "none";
      secure: boolean;
      path: string;
      maxAge: number;
    }
  ) => void;
}) {
  jar.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

