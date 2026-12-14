import type { Metadata } from "next";
import { brand } from "@/domain/model";
import "./globals.css";
export const metadata: Metadata = {
  title: brand,
  description: "Your private apartment community",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
