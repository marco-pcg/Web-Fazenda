import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PLANOS_PATH } from "@/features/planos-plantio/types";
export const metadata: Metadata = { title: "Planos de plantio" };
export default function PlanLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <nav aria-label="Localização" className="flex gap-3 text-sm">
        <Link href="/" className="underline">
          Início
        </Link>
        <Link href={PLANOS_PATH} className="underline">
          Planos de plantio
        </Link>
      </nav>
      {children}
    </div>
  );
}
