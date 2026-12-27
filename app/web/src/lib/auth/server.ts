import { cookies } from "next/headers";
import { siteUrl } from "@/lib/seo";

export type AuthStatus = "loading" | "authenticated" | "guest";

export async function getAuthStatus(): Promise<AuthStatus> {
  const cookie = (await cookies()).toString();
  if (!cookie) return "guest";

  try {
    const origin = process.env.AUTH_CHECK_ORIGIN ?? siteUrl;
    const response = await fetch(new URL("/api/auth/me", origin), {
      headers: { cookie, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });

    if (response.status === 401 || response.status === 403) return "guest";
    if (!response.ok) return "loading"; // let the browser retry

    const data = await response.json();
    const user = data?.user ?? data?.data?.user ?? data?.data;
    return user?.userId != null || user?.id != null ? "authenticated" : "guest";
  } catch {
    return "loading";
  }
}