"use client";

import { useMemo } from "react";

import { useTexts } from "@/lib/i18n/provider";
import type { NavItem } from "./sidebar-nav";

/** Sidebar navigation for customer-role accounts, in the selected language. */
export function useCustomerNavItems(): NavItem[] {
  const t = useTexts();

  return useMemo(
    () => [
      { label: t.dash.nav.customer.dashboard, href: "/dashboard/customer" },
      { label: t.dash.nav.customer.projects, href: "/projects" },
      { label: t.dash.nav.customer.deployments, href: "/deployments" },
      { label: t.dash.nav.customer.domains, href: "/domains" },
      { label: t.dash.nav.customer.settings, href: "/profile/customer/settings" },
    ],
    [t],
  );
}

/** Sidebar navigation for admin-role accounts, in the selected language. */
export function useAdminNavItems(): NavItem[] {
  const t = useTexts();

  return useMemo(
    () => [
      { label: t.dash.nav.admin.overview, href: "/dashboard/admin" },
      { label: t.dash.nav.admin.users, href: "/admin/users" },
      { label: t.dash.nav.admin.projects, href: "/admin/projects" },
      { label: t.dash.nav.admin.auditLog, href: "/profile/admin/history" },
      { label: t.dash.nav.admin.settings, href: "/profile/admin/settings" },
    ],
    [t],
  );
}
