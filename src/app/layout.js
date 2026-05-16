import { Inter } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/context/AppProviders";
import { CricketHeader } from "@/components/layout/CricketHeader";
import CricketFooter from "@/components/layout/CricketFooter";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "CricketSpire | Gully Cricket & Tournament Management",
  description:
    "Live scoring, tournaments, clubs, and turf booking for gully cricket and local leagues.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans`}>
        <AppProviders>
          <CricketHeader />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <CricketFooter />
        </AppProviders>
      </body>
    </html>
  );
}
