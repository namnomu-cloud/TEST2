import { JWT } from "google-auth-library";

// Shared service-account auth for both Google Sheets (data storage) and
// Google Drive (reference file uploads) — one credential, two APIs.
const globalForGoogle = globalThis as unknown as { googleJwt?: JWT };

function buildAuth(): JWT {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !rawKey) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY 환경변수가 설정되어 있지 않습니다.");
  }
  const key = rawKey.includes("\\n") ? rawKey.replace(/\\n/g, "\n") : rawKey;
  return new JWT({
    email,
    key,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive.file",
    ],
  });
}

function getJwt(): JWT {
  if (!globalForGoogle.googleJwt) {
    globalForGoogle.googleJwt = buildAuth();
  }
  return globalForGoogle.googleJwt;
}

export async function getGoogleAccessToken(): Promise<string> {
  const jwt = getJwt();
  const credentials = await jwt.authorize();
  if (!credentials.access_token) {
    throw new Error("구글 인증 토큰을 가져오지 못했습니다.");
  }
  return credentials.access_token;
}
