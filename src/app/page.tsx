import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { FeaturesBar } from "@/components/landing/FeaturesBar";
import { MonthlyPackages } from "@/components/landing/MonthlyPackages";
import { MenuCategories } from "@/components/landing/MenuCategories";
import { TodaysSpecial } from "@/components/landing/TodaysSpecial";
import { Footer } from "@/components/landing/Footer";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import "@/styles/np-home.css";

export default function Home() {
  return (
    <div className="np-home">
      <Header />
      <main>
        <Hero />
        <FeaturesBar />
        <TodaysSpecial />
        <MonthlyPackages />
        <MenuCategories />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
