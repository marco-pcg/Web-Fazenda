import { itensMenu } from "@/routes/menu";
import { useAuth } from "./useAuth";

export function useMenu() {
  const { pode, usuario } = useAuth();
  return itensMenu.filter(
    (item) =>
      pode(item.permissao) &&
      (!item.perfis || (usuario !== null && item.perfis.includes(usuario.perfil))),
  );
}
