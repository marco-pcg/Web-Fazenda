"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  colunasVendasConjuntas,
  filtrosVendasConjuntas,
} from "@/components/mercado/colunasVendasConjuntas";
import type { Valores } from "@/data/formulario";
import { camposVenda, paraVendaPayload, validarVenda } from "@/data/ordens/ordem";
import { cooperativaService } from "@/services/cooperativa/cooperativa.service";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import {
  useEstoqueDoUsuario,
  useFazendasMercado,
  useNomesTurmas,
  useProdutos,
} from "@/hooks/useOpcoesMercado";

export default function VendasConjuntasPage() {
  const router = useRouter();
  const { pode, usuario } = useAuth();
  const perfil = usuario?.perfil ?? "";
  const podeCriar = perfil === "aluno" && pode("cooperativa:participar");

  const lista = useListaPaginada(cooperativaService.listar);
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();
  const turmas = useNomesTurmas();
  const estoque = useEstoqueDoUsuario(perfil === "aluno");
  const formulario = useModal<null>();

  const criar = useMutacao(
    (valores: Valores) => cooperativaService.criar(paraVendaPayload(valores)),
    "Venda conjunta criada",
  );

  const colunas = useMemo(() => colunasVendasConjuntas(produtos.nomes), [produtos.nomes]);
  const filtros = useMemo(
    () => filtrosVendasConjuntas(produtos.opcoes, turmas.opcoes),
    [produtos.opcoes, turmas.opcoes],
  );
  const campos = useMemo(
    () => camposVenda(produtos.opcoesAtivos, fazendas.opcoes),
    [produtos.opcoesAtivos, fazendas.opcoes],
  );

  async function aoCriar(valores: Valores) {
    if (await criar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
      estoque.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    criar.limparErro();
  }

  return (
    <>
      <PageHeader
        titulo="Vendas conjuntas"
        descricao="Lotes formados por contribuições de várias fazendas da turma"
        acoes={
          podeCriar && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova venda conjunta
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunas}
        itens={lista.itens}
        carregando={lista.carregando}
        erro={lista.erro}
        onTentarNovamente={lista.recarregar}
        total={lista.total}
        pagina={lista.pagina}
        limite={lista.limite}
        totalPaginas={lista.totalPaginas}
        onMudarPagina={lista.mudarPagina}
        onMudarLimite={lista.mudarLimite}
        filtros={
          <FilterBar
            filtros={filtros}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={(venda) => router.push(`/vendas-conjuntas/${venda.id}`)}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo="Nova venda conjunta"
        descricao="Você abre o lote com a primeira contribuição da sua fazenda."
        campos={campos}
        valoresIniciais={
          fazendas.opcoes.length === 1 ? { fazenda_id: fazendas.opcoes[0].valor } : undefined
        }
        validar={(valores) => validarVenda(valores, estoque.estoque)}
        textoSalvar="Criar venda conjunta"
        enviando={criar.enviando}
        erroApi={criar.erro}
        onSalvar={aoCriar}
        onFechar={fecharFormulario}
      />
    </>
  );
}
