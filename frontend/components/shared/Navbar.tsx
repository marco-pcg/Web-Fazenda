import { LogOut, Menu, Sprout, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "./ThemeToggle";

type NavbarProps = {
  nomeSistema?: string;
  email: string;
  perfil: string;
  onSair: () => void;
  onAbrirMenu: () => void;
};

export function Navbar({
  nomeSistema = "Web Fazenda",
  email,
  perfil,
  onSair,
  onAbrirMenu,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background px-4">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Abrir menu"
        onClick={onAbrirMenu}
      >
        <Menu aria-hidden="true" />
      </Button>
      <div className="flex items-center gap-2 font-semibold">
        <Sprout className="size-5" aria-hidden="true" />
        {nomeSistema}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <User aria-hidden="true" />
              <span className="hidden max-w-48 truncate sm:inline">{email}</span>
              <Badge variant="secondary">{perfil}</Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="flex flex-col">
              <span>{email}</span>
              <span className="text-xs font-normal text-muted-foreground">
                Perfil: {perfil}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSair}>
              <LogOut aria-hidden="true" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
