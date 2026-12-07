import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Opcao } from "@/data/formulario";
import type { Producao } from "@/data/producoes/producao";

export function colunasProducoes(temporadas: Record<string, string>): Coluna<Producao>[] {
  return [
    { chave: "produto", titulo: "Produto", ordenavel: true },
    {
      chave: "quantidade",
      titulo: "Quantidade",
      ordenavel: true,
      render: (p) => p.quantidade.toLocaleString("pt-BR", { maximumFractionDigits: 2 }),
    },
    { chave: "fatorAplicado", titulo: "Fator aplicado", ordenavel: true, render: (p) => `× ${p.fatorAplicado}` },
    { chave: "temporadaId", titulo: "Temporada", render: (p) => temporadas[p.temporadaId] ?? "-" },
    {
      chave: "criadoEm",
      titulo: "Data",
      ordenavel: true,
      render: (p) => new Date(p.criadoEm).toLocaleDateString("pt-BR"),
    },
  ];
}

export function filtrosProducoes(fazendas: Opcao[], temporadas: Opcao[]): Filtro[] {
  return [
    { nome: "produto", rotulo: "Produto", tipo: "texto", placeholder: "Ex.: leite" },
    { nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", opcoes: fazendas },
    { nome: "temporada_id", rotulo: "Temporada", tipo: "select", opcoes: temporadas },
    { nome: "data_inicio", rotulo: "De", tipo: "data" },
    { nome: "data_fim", rotulo: "Até", tipo: "data" },
  ];
}
