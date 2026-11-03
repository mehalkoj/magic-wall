import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Magic Wall",
  description: "Magic Wall for Election Night",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
