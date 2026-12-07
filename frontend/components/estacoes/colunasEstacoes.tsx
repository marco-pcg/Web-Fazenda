import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { nomeDaEstacao, opcoesEstacao, type Estacao } from "@/data/estacoes/estacao";

export const colunasEstacoes: Coluna<Estacao>[] = [
  { chave: "ordem", titulo: "Ordem", ordenavel: true },
  { chave: "nome", titulo: "Nome", ordenavel: true, render: (estacao) => nomeDaEstacao(estacao.nome) },
  {
    chave: "fatorProdutividade",
    titulo: "Fator de produtividade",
    ordenavel: true,
    render: (estacao) => `× ${estacao.fatorProdutividade}`,
  },
  {
    chave: "fatorAgua",
    titulo: "Fator de água",
    ordenavel: true,
    render: (estacao) => `× ${estacao.fatorAgua}`,
  },
];

export const filtrosEstacoes: Filtro[] = [
  { nome: "nome", rotulo: "Nome", tipo: "select", opcoes: opcoesEstacao },
  { nome: "ordem", rotulo: "Ordem", tipo: "numero", placeholder: "Ex.: 1" },
];
