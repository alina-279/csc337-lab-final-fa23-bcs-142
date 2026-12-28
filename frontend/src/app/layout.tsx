import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import { Footer } from "@/components/footer";
import { NavBar } from "@/components/nav-bar";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Campus Lab Equipment", template: "%s | Campus Lab Equipment" },
  description: "Find lab equipment at CUI and book it for the time you need.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <NavBar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-20 sm:px-6">{children}</main>
        </Providers>
        <Footer />
      </body>
    </html>
  );
}
