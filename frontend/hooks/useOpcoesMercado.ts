import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { useCarregamento } from "./useCarregamento";
import { useTurmas } from "./useOpcoesEstacoesAnimais";
import { listarTodas } from "@/services/listarTodas";
import { produtosService } from "@/services/produtos/produtos.service";
import { fazendasService } from "@/services/fazendas/fazendas.service";
import { estoqueService } from "@/services/estoque/estoque.service";
import { paraMapa, paraOpcoes } from "@/data/opcoes";
import type { Produto } from "@/data/produtos/produto";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { ItemEstoque } from "@/data/estoque/estoque";

const nenhumProduto: Produto[] = [];
const nenhumaFazenda: Fazenda[] = [];
const nenhumEstoque: ItemEstoque[] = [];

function buscarProdutos() {
  return listarTodas(produtosService.listar);
}

function buscarFazendas() {
  return listarTodas(fazendasService.listar);
}

function buscarEstoque() {
  return listarTodas(estoqueService.listar);
}

export function useProdutos() {
  const { dados, erro, recarregar } = useCarregamento(buscarProdutos, nenhumProduto);
  const ativos = useMemo(() => dados.filter((produto) => produto.ativo), [dados]);
  const opcoes = useMemo(() => paraOpcoes(dados, (produto) => produto.nome), [dados]);
  const opcoesAtivos = useMemo(() => paraOpcoes(ativos, (produto) => produto.nome), [ativos]);
  const nomes = useMemo(() => paraMapa(opcoes), [opcoes]);
  const precosBase = useMemo(
    () => Object.fromEntries(dados.map((produto) => [produto.id, produto.precoBase])),
    [dados],
  );
  return {
    produtos: dados,
    carregado: dados !== nenhumProduto,
    opcoes,
    opcoesAtivos,
    nomes,
    precosBase,
    erro,
    recarregar,
  };
}

export function useFazendasMercado() {
  const { usuario, pode } = useAuth();
  const ativo = pode("fazendas:listar");
  const { dados, erro } = useCarregamento(buscarFazendas, nenhumaFazenda, ativo);
  const sub = usuario?.sub;
  const perfil = usuario?.perfil;
  const fazendas = useMemo(
    () => (perfil === "aluno" ? dados.filter((fazenda) => fazenda.usuario_id === sub) : dados),
    [dados, perfil, sub],
  );
  const nomes = useMemo(
    () => paraMapa(paraOpcoes(dados, (fazenda) => fazenda.nome)),
    [dados],
  );
  const opcoes = useMemo(
    () => paraOpcoes(fazendas, (fazenda) => fazenda.nome),
    [fazendas],
  );
  return {
    fazendas,
    carregado: !ativo || dados !== nenhumaFazenda || !!erro,
    opcoes,
    nomes,
    erro,
  };
}

export function useEstoqueDoUsuario(ativo = true) {
  const { dados, erro, recarregar } = useCarregamento(buscarEstoque, nenhumEstoque, ativo);
  return { estoque: dados, erro, recarregar };
}

export function useNomesTurmas() {
  const { pode } = useAuth();
  const { dados } = useTurmas(pode("turmas:listar"));
  const opcoes = useMemo(() => paraOpcoes(dados, (turma) => turma.nome), [dados]);
  const nomes = useMemo(() => paraMapa(opcoes), [opcoes]);
  return { opcoes, nomes };
}
