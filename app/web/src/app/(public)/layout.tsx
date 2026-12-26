import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Clears the fixed marketing navbar. */}
      <div aria-hidden="true" className="h-16" />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
