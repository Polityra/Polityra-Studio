import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { getAuthStatus } from "@/lib/auth/server";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const authStatus = await getAuthStatus();

  return (
    <>
      {/* Clears the fixed marketing navbar. */}
      <div aria-hidden="true" className="h-16" />
      <Navbar initialAuthStatus={authStatus} />
      {children}
      <Footer />
    </>
  );
}