"use client";

import { createContext, useContext } from "react";

export type SessionUser = {
  name?: string | null;
  displayName?: string | null;
  full_name?: string | null;
  fullName?: string | null;
  email?: string | null;
  role?: string | null;
};

const DashboardUserContext = createContext<SessionUser | null>(null);

export function DashboardUserProvider({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <DashboardUserContext.Provider value={user}>
      {children}
    </DashboardUserContext.Provider>
  );
}

export const useDashboardUser = () => useContext(DashboardUserContext);