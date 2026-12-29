import type { Metadata } from "next";
import "./globals.css";
import { HovaShell } from "@/components/hova-shell";

export const metadata: Metadata = {
  title: "HOVA — Your next place in Hargeisa",
  description: "Rent, buy, or find an engineer with HOVA.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><HovaShell>{children}</HovaShell></body></html>;
}
