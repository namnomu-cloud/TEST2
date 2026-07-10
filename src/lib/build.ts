export const BUILD_SHA = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "unknown";
