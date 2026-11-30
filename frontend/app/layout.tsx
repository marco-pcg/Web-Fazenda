import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ContextProvider } from "@/components/providers/context-provider";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { getSession } from "@/lib/auth/server";
import "./globals.css";

// Evaluate the optional auth guard per request, including after configuration changes.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Web Fazenda", template: "%s | Web Fazenda" },
  description: "Plataforma de gestão acadêmica e agropecuária",
};
export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user } =
    process.env.AUTH_REQUIRED === "true" ? await getSession() : { user: null };
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ContextProvider initialUser={user}>
          <WorkspaceShell>{children}</WorkspaceShell>
        </ContextProvider>
      </body>
    </html>
  );
}
