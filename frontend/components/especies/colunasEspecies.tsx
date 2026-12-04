import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import type { Especie } from "@/data/especies/especie";

export const statusAtivo: MapaStatus = {
  true: { texto: "Ativa", variante: "default" },
  false: { texto: "Inativa", variante: "secondary" },
};

const formatoMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const colunasEspecies: Coluna<Especie>[] = [
  { chave: "nome", titulo: "Nome", ordenavel: true },
  {
    chave: "produto",
    titulo: "Produto",
    ordenavel: true,
    render: (especie) => `${especie.produto} (${especie.unidade})`,
  },
  { chave: "consumoRacao", titulo: "Ração/animal", ordenavel: true },
  { chave: "producao", titulo: "Produção/animal", ordenavel: true },
  {
    chave: "precoBase",
    titulo: "Preço base",
    ordenavel: true,
    render: (especie) => formatoMoeda.format(especie.precoBase),
  },
  {
    chave: "taxaCrescimento",
    titulo: "Crescimento",
    ordenavel: true,
    render: (especie) => `${(especie.taxaCrescimento * 100).toFixed(1)}%`,
  },
  {
    chave: "ativo",
    titulo: "Status",
    render: (especie) => <StatusBadge status={especie.ativo} mapa={statusAtivo} />,
  },
];

export const filtrosEspecies: Filtro[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", placeholder: "Ex.: Cabra" },
  { nome: "produto", rotulo: "Produto", tipo: "texto", placeholder: "Ex.: leite" },
];
