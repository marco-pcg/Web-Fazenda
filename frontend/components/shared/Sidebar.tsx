import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { ItemMenu } from "@/routes/menu";

type SidebarProps = {
  itens: ItemMenu[];
  caminhoAtual: string;
  aberto: boolean;
  onFechar: () => void;
};

function estaAtivo(href: string, caminhoAtual: string) {
  if (href === "/") return caminhoAtual === "/";
  return caminhoAtual === href || caminhoAtual.startsWith(`${href}/`);
}

function ListaMenu({
  itens,
  caminhoAtual,
  onNavegar,
}: {
  itens: ItemMenu[];
  caminhoAtual: string;
  onNavegar?: () => void;
}) {
  const grupos = [...new Set(itens.map((item) => item.grupo))];

  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-4 p-3">
      {grupos.map((grupo) => (
        <div key={grupo} className="flex flex-col gap-1">
          <p className="px-3 text-xs font-medium text-muted-foreground uppercase">
            {grupo}
          </p>
          {itens
            .filter((item) => item.grupo === grupo)
            .map((item) => {
              const ativo = estaAtivo(item.href, caminhoAtual);
              const Icone = item.icone;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavegar}
                  aria-current={ativo ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent",
                    ativo && "bg-accent font-medium text-accent-foreground",
                  )}
                >
                  <Icone className="size-4" aria-hidden="true" />
                  {item.titulo}
                </Link>
              );
            })}
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({ itens, caminhoAtual, aberto, onFechar }: SidebarProps) {
  return (
    <>
      <aside className="hidden w-60 shrink-0 overflow-y-auto border-r md:block">
        <ListaMenu itens={itens} caminhoAtual={caminhoAtual} />
      </aside>

      <Sheet
        open={aberto}
        onOpenChange={(abrir) => {
          if (!abrir) onFechar();
        }}
      >
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader>
            <SheetTitle>Web Fazenda</SheetTitle>
            <SheetDescription className="sr-only">Menu de navegação</SheetDescription>
          </SheetHeader>
          <ListaMenu
            itens={itens}
            caminhoAtual={caminhoAtual}
            onNavegar={onFechar}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
