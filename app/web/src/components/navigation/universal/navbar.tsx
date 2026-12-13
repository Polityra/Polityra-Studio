
import { Suspense } from "react";
import { ApiError, request } from "@/lib/api/proxy";
import { NavbarClient } from "./navbar-client";

async function NavbarAuth() {
  let authenticated = false;

  try {
    const result = await request<{ userId: number }>("/api/auth/me");
    authenticated = Boolean(result.data?.userId);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }

  return <NavbarClient authenticated={authenticated} />;
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-transparent bg-transparent">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Keep the navbar space reserved during loading */}
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarAuth />
    </Suspense>
  );
}
