import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yawp — Sound Your Barbaric Yawp",
  description:
    "A social platform for humans. Text-first, chronological, no algorithms. Be yourself or be gone.",
  openGraph: {
    title: "Yawp",
    description: "Sound your barbaric yawp over the roofs of the world.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
