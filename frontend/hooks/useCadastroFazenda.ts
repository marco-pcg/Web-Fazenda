import { useState } from "react";
import { useListaPaginada } from "./useListaPaginada";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { validarCadastro } from "@/data/fazendas/validacao";
import type { Campo, Valores } from "@/data/formulario";
import type { Pagina, ParametrosLista } from "@/data/paginacao";
import type { ErroApi } from "@/lib/api/erros";
type Cadastro<T> = {
  listar: (p: ParametrosLista) => Promise<Pagina<T>>;
  criar: (v: Valores) => Promise<{ status: number }>;
  editar: (id: string, v: Valores) => Promise<{ status: number }>;
  excluir: (id: string) => Promise<{ status: number }>;
};
export function useCadastroFazenda<T extends { id: string }>(
  servico: Cadastro<T>,
  campos: Campo[],
) {
  const lista = useListaPaginada(servico.listar);
  const formulario = useModal<T>();
  const confirmacao = useModal<T>();
  const [erroValidacao, setErroValidacao] = useState<ErroApi | null>(null);
  const salvar = useMutacao((v: Valores) =>
    formulario.item ? servico.editar(formulario.item.id, v) : servico.criar(v),
  );
  const excluir = useMutacao(
    (id: string) => servico.excluir(id),
    "Excluído com sucesso",
  );
  async function aoSalvar(v: Valores) {
    const erros = validarCadastro(
      formulario.item ? campos.filter((c) => c.nome !== "fazenda_id") : campos,
      v,
    );
    if (erros.length) {
      setErroValidacao({ status: 400, mensagem: erros[0], campos: erros });
      return;
    }
    setErroValidacao(null);
    if (await salvar.executar(v)) {
      formulario.fechar();
      lista.recarregar();
    }
  }
  async function aoExcluir() {
    if (confirmacao.item && (await excluir.executar(confirmacao.item.id))) {
      confirmacao.fechar();
      lista.recarregar();
    }
  }
  function abrir(item?: T) {
    setErroValidacao(null);
    salvar.limparErro();
    formulario.abrir(item);
  }
  function confirmar(item: T) {
    excluir.limparErro();
    confirmacao.abrir(item);
  }
  return {
    lista,
    formulario,
    confirmacao,
    salvar,
    excluir,
    erroValidacao,
    aoSalvar,
    aoExcluir,
    abrir,
    confirmar,
  };
}
