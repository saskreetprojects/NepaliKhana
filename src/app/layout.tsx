import type { Metadata, Viewport } from "next";
import { Nunito, Work_Sans } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf6f0",
};

export const metadata: Metadata = {
  title: "Nepali Khana | Authentic Nepali Food in Dubai",
  description:
    "Home-cooked Nepali taste delivered fresh every day in Dubai. Monthly meal packages, daily specials, and authentic dal bhat, momo, and more.",
  metadataBase: new URL(siteUrl),
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  appleWebApp: {
    capable: true,
    title: "Nepali Khana",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Nepali Khana | Authentic Nepali Food in Dubai",
    description:
      "Home-cooked Nepali taste delivered fresh every day in Dubai. Monthly meal packages, daily specials, and more.",
    type: "website",
    locale: "en_AE",
    images: [
      {
        url: "/images/heroimg.png",
        width: 1200,
        height: 630,
        alt: "Traditional Nepali Thali — Nepali Khana Dubai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nepali Khana | Authentic Nepali Food in Dubai",
    description:
      "Home-cooked Nepali taste delivered fresh every day in Dubai.",
    images: ["/images/heroimg.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${nunito.variable} ${workSans.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
