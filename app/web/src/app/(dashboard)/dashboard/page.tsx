
import { redirect } from "next/navigation";
import { getLocale } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { ApiError, request } from "@/lib/api/proxy";

interface AuthUser {
  userId: number;
  email: string;
  displayName?: string;
  role: string;
  status?: string;
}

export default async function DashboardRouter() {
  const locale = await getLocale();
  let user: AuthUser | undefined;

  try {
    const result = await request<AuthUser>("/api/auth/role-check");
    user = result.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect(localizedHref("/login", locale));
    }

    // Do not hide backend errors as authentication failures.
    throw error;
  }

  if (!user?.userId) {
    redirect(localizedHref("/login", locale));
  }

  if (user.status && user.status !== "active") {
    redirect(localizedHref("/login", locale));
  }

  switch (user.role?.toLowerCase()) {
    case "admin":
      redirect(localizedHref("/dashboard/admin", locale));

    case "customer":
      redirect(localizedHref("/dashboard/customer", locale));

    default:
      redirect(localizedHref("/login", locale));
  }
}
