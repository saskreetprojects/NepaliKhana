import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/landing-data";

export function Hero() {
  return (
    <section
      id="home"
      className="relative w-full min-h-[calc(100vh-4.25rem)] overflow-hidden"
    >
      <Image
        src="/images/heroimg.png"
        alt="Traditional Nepali Thali - Dal Bhat with curries"
        fill
        className="object-cover object-center"
        priority
        quality={100}
        unoptimized
        sizes="100vw"
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4.25rem)] max-w-7xl items-center px-4 py-14 lg:px-8 lg:py-16">
        <div className="max-w-lg">
          <div className="gold-divider mb-4 max-w-[16rem]">
            <span className="gold-ornament whitespace-nowrap text-xs tracking-[0.22em] text-gold">
              AUTHENTIC HOME-STYLE
            </span>
          </div>

          <h1 className="font-serif text-3xl font-bold leading-tight text-red-primary sm:text-4xl lg:text-5xl xl:text-6xl">
            NEPALI FOOD
            <br />
            IN DUBAI
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-brown-medium/90 sm:text-base">
            Home-cooked taste, delivered fresh every day. Enjoy the real taste of
            Nepal, right at your doorstep.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-red-primary px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-red-dark hover:shadow-xl"
            >
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </a>
            <Link
              href="#packages"
              className="inline-flex items-center rounded-md border-2 border-red-primary bg-cream px-5 py-3 text-sm font-semibold text-red-primary transition-all hover:bg-red-primary hover:text-white"
            >
              View Packages
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
