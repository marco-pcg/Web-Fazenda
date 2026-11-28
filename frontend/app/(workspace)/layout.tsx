import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/server";
export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (process.env.AUTH_REQUIRED === "true") await requireUser();
  return children;
}
