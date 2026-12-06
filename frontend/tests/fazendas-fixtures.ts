import type { Cultura } from "@/data/culturas/cultura";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Plantio } from "@/data/plantios/plantio";
export const cultura: Cultura = {
  id: "cultura",
  nome: "Milho",
  estacoes: ["primavera"],
  area_por_unidade: 2,
  agua_por_unidade: 3,
  dias_crescimento: 10,
  rendimento_por_unidade: 5,
  valor_por_unidade: 20,
};
export const fazenda: Fazenda = {
  id: "fazenda",
  nome: "Fazenda escola",
  agua_total: 100,
  agua_disponivel: 60,
  estacao_atual: "primavera",
  temporada_atual: 2,
  recursos: { area_total: 30, area_livre: 10 },
  talhoes: [
    {
      id: "livre",
      fazenda_id: "fazenda",
      codigo: "A1",
      area: 10,
      status: "livre",
    },
    {
      id: "ocupado",
      fazenda_id: "fazenda",
      codigo: "A2",
      area: 20,
      status: "plantado",
    },
  ],
};
export const plantio: Plantio = {
  id: "plantio",
  talhao_id: "ocupado",
  cultura_id: "cultura",
  quantidade: 4,
  area_usada: 8,
  agua_usada: 12,
  temporada: 2,
  data_plantio: "2026-12-01",
  data_prevista_colheita: "2026-12-11",
  status: "em_crescimento",
  penalidade_rotacao: false,
};
