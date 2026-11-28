"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/components/providers/context-provider";
import { authRequest } from "@/lib/auth/client";

export function SessionControls() {
  const { user } = useAppContext();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    let checking = false;
    async function checkSession() {
      if (checking || document.visibilityState === "hidden") return;
      checking = true;
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (response.status === 401) {
          router.replace("/auth/login");
          router.refresh();
        }
      } catch {
        /* A temporary network error must not sign the user out. */
      } finally {
        checking = false;
      }
    }
    const interval = window.setInterval(checkSession, 60_000);
    window.addEventListener("focus", checkSession);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", checkSession);
    };
  }, [router, user]);
  if (!user)
    return (
      <Link className="text-sm underline" href="/auth/login">
        Entrar
      </Link>
    );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/auth/me" className="text-sm underline">
        Minha conta
      </Link>
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(null);
          try {
            await authRequest("logout");
            router.replace("/auth/login");
            router.refresh();
          } catch (cause) {
            setError(
              cause instanceof Error ? cause.message : "Não foi possível sair.",
            );
          } finally {
            setPending(false);
          }
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        {pending ? "Saindo…" : "Sair"}
      </Button>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
