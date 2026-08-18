import { SiteHeader } from "@/components/shared/SiteHeader";
import { Footer } from "@/components/landing/Footer";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import "@/styles/np-page.css";

type PageShellProps = {
  children: React.ReactNode;
  showFooter?: boolean;
};

export function PageShell({ children, showFooter = true }: PageShellProps) {
  return (
    <div className="np-page">
      <SiteHeader />
      <main className="np-page__main">{children}</main>
      {showFooter && <Footer />}
      <WhatsAppButton />
    </div>
  );
}
