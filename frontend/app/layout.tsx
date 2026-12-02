import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/contexts/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Web Fazenda", template: "%s | Web Fazenda" },
  description: "Plataforma de gestão acadêmica e agropecuária",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
