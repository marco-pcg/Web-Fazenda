"use client";
import { FazendaDashboard } from "./FazendaDashboard";
import { OperacoesPlantio } from "@/components/plantios/OperacoesPlantio";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import type { useDadosFazenda } from "@/hooks/useDadosFazenda";
import type { useOperacoesPlantio } from "@/hooks/useOperacoesPlantio";
import { hoje } from "@/data/plantios/plantio";
export function PainelFazenda({
  painel,
  operacoes,
  podePlantar,
  podeColher,
  podeRecomendar,
  onSelecionar,
  titulo,
}: {
  painel: ReturnType<typeof useDadosFazenda>;
  operacoes: ReturnType<typeof useOperacoesPlantio>;
  podePlantar: boolean;
  podeColher: boolean;
  podeRecomendar: boolean;
  onSelecionar?: (id: string) => void;
  titulo: string;
}) {
  if (painel.erro)
    return (
      <ErrorState
        mensagem={painel.erro}
        onTentarNovamente={painel.recarregar}
      />
    );
  if (!painel.dados) return <LoadingState />;
  const { fazenda, fazendas, culturas, plantios } = painel.dados;
  return (
    <>
      <PageHeader titulo={titulo} />
      {onSelecionar && (
        <label className="mb-4 flex flex-col gap-2">
          Fazenda
          <select
            className="rounded border bg-background p-2"
            value={fazenda?.id ?? ""}
            onChange={(e) => onSelecionar(e.target.value)}
          >
            {fazendas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      {!fazenda ? (
        <EmptyState />
      ) : (
        <>
          <FazendaDashboard
            fazenda={fazenda}
            culturas={culturas}
            plantios={plantios}
            dataAtual={hoje()}
            onPlantar={podePlantar ? operacoes.abrir : undefined}
            onColher={podeColher ? operacoes.oferecerColheita : undefined}
          />
          <OperacoesPlantio
            fazenda={fazenda}
            culturas={culturas}
            plantios={plantios}
            operacoes={operacoes}
            podeRecomendar={podeRecomendar}
          />
        </>
      )}
    </>
  );
}
