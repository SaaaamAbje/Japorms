import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { PormaProvider } from "@/providers/porma-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#78836A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Japorms — Personal Wardrobe & Shopping Studio",
    template: "%s · Japorms",
  },
  description:
    "Manage your personal wardrobe, capture items to buy, analyze gaps, and track your style budget.",
  applicationName: "Japorms",
  appleWebApp: {
    capable: true,
    title: "Japorms",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <PormaProvider>{children}</PormaProvider>
      </body>
    </html>
  );
}
