import { api } from "@/lib/api/client";
import { paraPlano, type Plano } from "@/data/planos-plantio/plano";
export const planosPlantioService = {
  async recomendar(talhaoId: string) {
    const r = await api.post<Plano>(
      `/desafios-otimizacao/planos-plantio/talhoes/${talhaoId}`,
    );
    return { status: r.status, dados: paraPlano(r.data) };
  },
};
