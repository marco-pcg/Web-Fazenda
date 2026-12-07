"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasProdutos, filtrosProdutos } from "@/components/mercado/colunasProdutos";
import {
  camposEditarProduto,
  camposNovoProduto,
  paraProdutoPayload,
  paraValoresProduto,
  validarProduto,
  type Produto,
} from "@/data/produtos/produto";
import type { Valores } from "@/data/formulario";
import { produtosService } from "@/services/produtos/produtos.service";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";

export default function ProdutosPage() {
  const { pode, usuario } = useAuth();
  const podeGerenciar = pode("produtos:gerenciar") && usuario?.perfil === "admin";
  const lista = useListaPaginada(produtosService.listar);
  const formulario = useModal<Produto>();
  const confirmacao = useModal<Produto>();
  const salvar = useMutacao((valores: Valores) =>
    formulario.item
      ? produtosService.editar(formulario.item.id, paraProdutoPayload(valores, true))
      : produtosService.criar(paraProdutoPayload(valores, false)),
  );
  const desativar = useMutacao(
    (produto: Produto) => produtosService.editar(produto.id, { ativo: false }),
    "Produto desativado",
  );

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoDesativar() {
    if (confirmacao.item && (await desativar.executar(confirmacao.item))) {
      confirmacao.fechar();
      lista.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    salvar.limparErro();
  }

  return (
    <>
      <PageHeader
        titulo="Produtos"
        descricao="Produtos negociados no mercado, com preço base e sensibilidade"
        acoes={
          podeGerenciar && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Novo produto
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasProdutos}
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
        busca={lista.busca}
        onBuscar={lista.mudarBusca}
        placeholderBusca="Buscar por nome"
        filtros={
          <FilterBar
            filtros={filtrosProdutos}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onEditar={podeGerenciar ? formulario.abrir : undefined}
        onExcluir={podeGerenciar ? confirmacao.abrir : undefined}
        textoExcluir="Desativar"
        podeExcluir={(produto) => produto.ativo}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar produto" : "Novo produto"}
        campos={formulario.item ? camposEditarProduto : camposNovoProduto}
        valoresIniciais={formulario.item ? paraValoresProduto(formulario.item) : undefined}
        validar={validarProduto}
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Desativar produto"
        descricao={`O produto "${confirmacao.item?.nome ?? ""}" deixará de aceitar novas ofertas. Você pode reativá-lo editando o cadastro.`}
        textoConfirmar="Desativar"
        carregando={desativar.enviando}
        onConfirmar={aoDesativar}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
