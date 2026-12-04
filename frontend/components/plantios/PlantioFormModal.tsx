"use client";
import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "@/components/shared/ErrorState";
import { ResourceBar } from "@/components/fazendas/ResourceBar";
import type { Cultura } from "@/data/culturas/cultura";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Talhao } from "@/data/talhoes/talhao";
import type { Plantio, PlantioPayload } from "@/data/plantios/plantio";
import type { Recomendacao } from "@/data/planos-plantio/plano";
import type { ErroApi } from "@/lib/api/erros";

type PlantioFormModalProps = {
  aberto: boolean;
  talhao: Talhao;
  fazenda: Fazenda;
  culturas: Cultura[];
  anteriores: Plantio[];
  recomendacao?: Recomendacao | null;
  erro?: ErroApi | null;
  erroRecomendacao?: ErroApi | null;
  enviando?: boolean;
  recomendando?: boolean;
  onSalvar: (dados: PlantioPayload) => void;
  onRecomendar?: () => void;
  onFechar: () => void;
};
export function PlantioFormModal({
  aberto,
  talhao,
  fazenda,
  culturas,
  anteriores,
  recomendacao,
  erro,
  erroRecomendacao,
  enviando,
  recomendando,
  onSalvar,
  onRecomendar,
  onFechar,
}: PlantioFormModalProps) {
  const [culturaId, setCulturaId] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [erroLocal, setErroLocal] = useState("");
  const cultura = culturas.find((c) => c.id === culturaId);
  const numero = Number(quantidade);
  const quantidadeValida = Number.isInteger(numero) && numero >= 1;
  const area =
    cultura && quantidadeValida ? numero * cultura.area_por_unidade : 0;
  const agua =
    cultura && quantidadeValida ? numero * cultura.agua_por_unidade : 0;
  const rotacao = anteriores.some(
    (p) =>
      p.talhao_id === talhao.id &&
      p.cultura_id === culturaId &&
      p.temporada === fazenda.temporada_atual - 1,
  );
  const valor =
    cultura && quantidadeValida
      ? numero * cultura.valor_por_unidade * (rotacao ? 0.8 : 1)
      : 0;
  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!cultura || !cultura.estacoes.includes(fazenda.estacao_atual))
      return setErroLocal("Escolha uma cultura permitida nesta estação");
    if (!quantidadeValida)
      return setErroLocal("Quantidade deve ser um inteiro maior ou igual a 1");
    if (area > talhao.area) return setErroLocal("Área insuficiente no talhão");
    if (agua > fazenda.agua_disponivel)
      return setErroLocal("Água insuficiente na fazenda");
    setErroLocal("");
    onSalvar({
      talhao_id: talhao.id,
      cultura_id: cultura.id,
      quantidade: numero,
    });
  }
  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        if (!v) onFechar();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Plantar no talhão {talhao.codigo}</DialogTitle>
          <DialogDescription>
            Estação: {fazenda.estacao_atual}. Confira os recursos antes de
            plantar.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={enviar} noValidate className="space-y-4">
          {erro && <ErrorState mensagem={erro.mensagem} />}
          {erroLocal && (
            <p role="alert" className="text-destructive">
              {erroLocal}
            </p>
          )}
          <Label htmlFor="plantio-cultura">Cultura</Label>
          <select
            id="plantio-cultura"
            value={culturaId}
            onChange={(e) => setCulturaId(e.target.value)}
            className="w-full rounded border bg-background p-2"
          >
            <option value="">Selecione</option>
            {culturas.map((c) => {
              const permitida = c.estacoes.includes(fazenda.estacao_atual);
              return (
                <option key={c.id} value={c.id} disabled={!permitida}>
                  {c.nome}
                  {permitida ? "" : " — fora da estação atual"}
                </option>
              );
            })}
          </select>
          <Label htmlFor="plantio-quantidade">Quantidade</Label>
          <Input
            id="plantio-quantidade"
            type="number"
            min={1}
            step={1}
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="space-y-3">
              <h3 className="font-medium">Sua escolha</h3>
              <ResourceBar
                rotulo="Área usada"
                usado={area}
                total={talhao.area}
                tipo="area"
              />
              <ResourceBar
                rotulo="Água usada"
                usado={agua}
                total={fazenda.agua_disponivel}
                tipo="agua"
              />
              <p>Valor estimado: R$ {valor.toFixed(2)}</p>
              {rotacao && (
                <p role="status">
                  Mesma cultura da temporada passada: rendimento e valor -20%.
                </p>
              )}
            </section>
            <section className="space-y-3">
              <h3 className="font-medium">Recomendação</h3>
              {onRecomendar && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRecomendar}
                  disabled={recomendando}
                >
                  {recomendando ? "Calculando..." : "Pedir recomendação"}
                </Button>
              )}
              {erroRecomendacao && (
                <ErrorState mensagem={erroRecomendacao.mensagem} />
              )}
              {recomendacao && (
                <>
                  <p>{recomendacao.culturaNome}</p>
                  <p>Quantidade: {recomendacao.quantidade}</p>
                  <p>
                    Valor recomendado: R${" "}
                    {recomendacao.valorEstimado.toFixed(2)}
                  </p>
                  {recomendacao.penalidadeRotacao && (
                    <p>Recomendação com penalidade de rotação (-20%).</p>
                  )}
                </>
              )}
            </section>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onFechar}>
              Cancelar
            </Button>
            <Button disabled={enviando} type="submit">
              {enviando ? "Plantando..." : "Plantar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
