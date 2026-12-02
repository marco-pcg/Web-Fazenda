import { itensMenu } from "@/routes/menu";
import { useAuth } from "./useAuth";

export function useMenu() {
  const { pode } = useAuth();
  return itensMenu.filter((item) => pode(item.permissao));
}
