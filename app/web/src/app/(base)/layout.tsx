import { Navbar } from "@/components/navigation/universal/navbar";
import { Footer } from "@/components/navigation/universal/footer";

/**
 * Shared marketing chrome. The navbar and footer live in the layout (not in
 * each page) so Next.js preserves them across client-side navigations and
 * they never remount, re-fetch, or blink when switching pages.
 */
export default function BaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
