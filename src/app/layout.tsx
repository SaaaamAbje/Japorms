import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { StoreProvider } from "@/components/store-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Porma", template: "%s · Porma" },
  description: "Personal wardrobe management and shopping wishlist.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
