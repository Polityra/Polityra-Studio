import type { ReactNode } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { DashboardUserProvider } from "@/components/dashboard/user-provider";
import { verifyDashboardSession } from "./actions";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const user = await verifyDashboardSession();

  // Send only what the UI needs to the browser
  const { name, displayName, full_name, fullName, email, role } = user;

  return (
    <DashboardUserProvider
      user={{ name, displayName, full_name, fullName, email, role }}
    >
      {children}
    </DashboardUserProvider>
  );
}