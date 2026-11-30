"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/shared/content-state";
export function PlanError({
  message,
  status,
}: {
  message: string;
  status: number;
}) {
  const router = useRouter();
  return (
    <div className="space-y-4">
      <ErrorState
        message={message}
        onRetry={status >= 500 ? () => router.refresh() : undefined}
      />
      {status === 401 && (
        <Link href="/auth/login" className="underline">
          Entrar na minha conta
        </Link>
      )}
    </div>
  );
}
