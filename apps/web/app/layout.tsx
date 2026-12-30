import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PageShell } from "@/components/layout/page-shell";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LogiTwin | Connected logistics operations",
  description: "A connected logistics operations workspace for fleet, orders, warehouse and digital innovation.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PageShell>{children}</PageShell>
      </body>
    </html>
  );
}