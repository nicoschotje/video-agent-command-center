import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Video Agent Command Center",
  description: "Mock-mode command center for approval-gated AI video workflows."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
