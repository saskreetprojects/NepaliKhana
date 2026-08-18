import { SiteHeader } from "@/components/shared/SiteHeader";
import { Footer } from "@/components/landing/Footer";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import "@/styles/np-page.css";

type PageShellProps = {
  children: React.ReactNode;
  showFooter?: boolean;
  lockViewport?: boolean;
};

export function PageShell({
  children,
  showFooter = true,
  lockViewport = false,
}: PageShellProps) {
  return (
    <div className={`np-page${lockViewport ? " np-page--lock" : ""}`}>
      <SiteHeader />
      <main className="np-page__main">{children}</main>
      {showFooter && <Footer />}
      <WhatsAppButton />
    </div>
  );
}
