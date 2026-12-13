"use client";

import { useEffect, useState } from "react";
import type { SidebarUser } from "@/components/layout/sidebar-nav";

/** The signed-in user for the sidebar, or null while loading. */
export function useSessionUser(): SidebarUser | null {
  const [user, setUser] = useState<SidebarUser | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        const me = body?.data?.user ?? body?.data ?? body?.user ?? body;
        if (cancelled || !me?.email) return;
        setUser({
          name: me.displayName || me.full_name || me.fullName || me.name || me.email,
          email: me.email,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return user;
}
