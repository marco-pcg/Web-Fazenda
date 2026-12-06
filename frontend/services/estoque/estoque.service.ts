import { api } from "@/lib/api/client";

type LinhaEstoque = {
  fazenda_id: string;
  racao: number | string;
};

async function obterRacao(fazendaId: string) {
  const resposta = await api.get<{ dados: LinhaEstoque[] }>("/estoque", {
    params: { fazenda_id: fazendaId, page: 1, limit: 1 },
  });
  return Number(resposta.data.dados[0]?.racao ?? 0);
}

export const estoqueService = { obterRacao };
