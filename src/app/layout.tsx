import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { HovaShell } from "@/components/hova-shell";

const outfit = localFont({
  src: "../../public/fonts/Outfit-Variable.ttf",
  display: "swap",
  variable: "--font-outfit",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "HOVA — Find your place in Hargeisa",
  description: "Explore rentals, properties for sale, and local engineers in Hargeisa with HOVA.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={outfit.variable}><body><HovaShell>{children}</HovaShell></body></html>;
}
