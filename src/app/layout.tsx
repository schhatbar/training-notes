import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Training Notes",
  description: "Share notes and messages with your students",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
