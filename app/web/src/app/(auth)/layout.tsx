/* eslint-disable react-hooks/purity */

import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface AuthUser {
  userId: number;
  email: string;
  displayName: string;
  role: string;
  status: string;
}

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const { appendFileSync } = await import("fs");
    appendFileSync("/tmp/auth-layout-debug.log", "UNCOND-REACHED\n");
  } catch {}
  redirect("/dashboard/customer");
}
