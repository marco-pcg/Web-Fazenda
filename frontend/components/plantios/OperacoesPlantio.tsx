import { PlantioFormModal } from "./PlantioFormModal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import type { useOperacoesPlantio } from "@/hooks/useOperacoesPlantio";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Cultura } from "@/data/culturas/cultura";
import {
  calcularPerda,
  diasPassados,
  hoje,
  type Plantio,
} from "@/data/plantios/plantio";
export function OperacoesPlantio({
  operacoes: o,
  fazenda,
  culturas,
  plantios,
  podeRecomendar,
}: {
  operacoes: ReturnType<typeof useOperacoesPlantio>;
  fazenda: Fazenda;
  culturas: Cultura[];
  plantios: Plantio[];
  podeRecomendar: boolean;
}) {
  const p = o.confirmacao.item;
  const c = culturas.find((c) => c.id === p?.cultura_id);
  const crescimento =
    c?.dias_crescimento ??
    (p ? diasPassados(p.data_plantio, p.data_prevista_colheita) : 1);
  const perda = p
    ? calcularPerda(diasPassados(p.data_plantio), crescimento)
    : 0;
  const dataFutura = !!p && p.data_plantio.slice(0, 10) > hoje();
  return (
    <>
      {o.aviso && (
        <p role="status" className="rounded border p-3">
          {o.aviso}
        </p>
      )}
      {o.formulario.item && (
        <PlantioFormModal
          key={o.formulario.item.id}
          aberto={o.formulario.aberto}
          talhao={o.formulario.item}
          fazenda={fazenda}
          culturas={culturas}
          anteriores={plantios}
          recomendacao={o.recomendacao}
          erro={o.salvar.erro}
          erroRecomendacao={o.recomendar.erro}
          enviando={o.salvar.enviando}
          recomendando={o.recomendar.enviando}
          onSalvar={o.aoSalvar}
          onFechar={o.formulario.fechar}
          onRecomendar={
            podeRecomendar
              ? () => o.recomendar.executar(o.formulario.item!.id)
              : undefined
          }
        />
      )}
      {o.colher.erro && <ErrorState mensagem={o.colher.erro.mensagem} />}
      <ConfirmDialog
        aberto={o.confirmacao.aberto}
        titulo="Colher plantio"
        descricao={
          o.colher.erro?.mensagem ??
          (dataFutura
            ? "A data da colheita não pode ser antes do plantio."
            : `Perda prevista por antecipação: ${(perda * 100).toFixed(2)}%.${p?.penalidade_rotacao ? " Rotação: aproveitamento reduzido em mais 20%." : ""} Confirma a colheita?`)
        }
        carregando={o.colher.enviando || dataFutura}
        onConfirmar={o.aoColher}
        onCancelar={o.confirmacao.fechar}
      />
    </>
  );
}
