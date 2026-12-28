import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOVA — Find your next home in Hargeisa",
  description: "Search, compare and request viewings for rental homes across Hargeisa, Somaliland.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
