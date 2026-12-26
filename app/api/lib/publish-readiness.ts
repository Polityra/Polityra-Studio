/**
 * Publish readiness for account publishing.
 *
 * Derives, from existing tables only, whether an account may publish its
 * projects: the account must be active, the email verified, and the
 * payment provider (Stripe) connected. Used by the verification status
 * endpoint and enforced server-side in the deployment and domain routes.
 */
import type { Pool } from "mysql2/promise";

export type PublishRequirementId =
  | "account_active"
  | "email_verified"
  | "stripe_connected";

export type PublishRequirement = {
  id: PublishRequirementId;
  met: boolean;
  /** Canonical English route the user should visit to satisfy this item. */
  actionHref: string;
};

export type PublishReadiness = {
  emailVerified: boolean;
  accountStatus: string;
  accountActive: boolean;
  stripe: {
    connected: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
  };
  requirements: PublishRequirement[];
  canPublish: boolean;
};

function isTruthy(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

export async function getPublishReadiness(pool: Pool, userId: number): Promise<PublishReadiness> {
  const [userRows] = await pool.query(
    "SELECT status, email_verified_at FROM users WHERE id = ?",
    [userId]
  );
  const user = (userRows as Array<Record<string, unknown>>)[0] ?? {};
  const accountStatus = String(user.status ?? "pending");
  const accountActive = accountStatus === "active";
  const emailVerified =
    user.email_verified_at != null && String(user.email_verified_at).length > 0;

  const [stripeRows] = await pool.query(
    "SELECT charges_enabled, payouts_enabled, details_submitted FROM merchant_stripe_accounts WHERE user_id = ? ORDER BY id DESC LIMIT 1",
    [userId]
  );
  const stripeRow = (stripeRows as Array<Record<string, unknown>>)[0] ?? null;
  const stripe = {
    connected: stripeRow != null,
    chargesEnabled: isTruthy(stripeRow?.charges_enabled),
    payoutsEnabled: isTruthy(stripeRow?.payouts_enabled),
    detailsSubmitted: isTruthy(stripeRow?.details_submitted),
  };

  const requirements: PublishRequirement[] = [
    { id: "account_active", met: accountActive, actionHref: "/profile/customer/settings" },
    { id: "email_verified", met: emailVerified, actionHref: "/profile/customer/settings" },
    { id: "stripe_connected", met: stripe.connected, actionHref: "/billing" },
  ];

  const canPublish = accountActive && emailVerified && stripe.connected;

  return { emailVerified, accountStatus, accountActive, stripe, requirements, canPublish };
}
