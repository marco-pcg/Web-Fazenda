"use client";
import { useState } from "react";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterBar } from "@/components/shared/FilterBar";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { ResourceBar } from "./ResourceBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Cultura } from "@/data/culturas/cultura";
import type { Talhao } from "@/data/talhoes/talhao";
import {
  calcularPrevisao,
  diasPassados,
  type Plantio,
} from "@/data/plantios/plantio";
const estados: MapaStatus = {
  livre: { texto: "Livre", variante: "outline" },
  plantado: { texto: "Plantado", variante: "secondary" },
  pronto: { texto: "Pronto", variante: "default" },
};
type FazendaDashboardProps = {
  fazenda: Fazenda;
  plantios: Plantio[];
  culturas: Cultura[];
  dataAtual: string;
  onPlantar?: (t: Talhao) => void;
  onColher?: (p: Plantio) => void;
};
export function FazendaDashboard({
  fazenda,
  plantios,
  culturas,
  dataAtual,
  onPlantar,
  onColher,
}: FazendaDashboardProps) {
  const [busca, setBusca] = useState("");
  const [estadoFiltrado, setEstadoFiltrado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const ativos = plantios.filter((p) => p.status !== "colhido");
  const areaTotal =
    fazenda.recursos?.area_total ??
    fazenda.talhoes.reduce((s, t) => s + t.area, 0);
  const areaLivre =
    fazenda.recursos?.area_livre ??
    fazenda.talhoes
      .filter((t) => t.status === "livre")
      .reduce((s, t) => s + t.area, 0);
  const valor = ativos.reduce((s, p) => {
    const c = culturas.find((c) => c.id === p.cultura_id);
    return (
      s +
      (c
        ? calcularPrevisao(
            p.quantidade,
            c.valor_por_unidade,
            c.dias_crescimento,
            c.dias_crescimento,
            p.penalidade_rotacao,
          )
        : 0)
    );
  }, 0);
  const filtrados = fazenda.talhoes.filter((t) => {
    const p = ativos.find((p) => p.talhao_id === t.id);
    const pronto =
      p &&
      (p.status === "pronto" ||
        p.data_prevista_colheita.slice(0, 10) <= dataAtual);
    const estado = pronto ? "pronto" : t.status;
    return (
      t.codigo.toLowerCase().includes(busca.toLowerCase()) &&
      (!estadoFiltrado || estado === estadoFiltrado)
    );
  });
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / limite));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice(
    (paginaAtual - 1) * limite,
    paginaAtual * limite,
  );
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{fazenda.nome}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <section className="space-y-3 rounded border p-4">
          <h3>
            Água disponível: {fazenda.agua_disponivel} / {fazenda.agua_total}
          </h3>
          <ResourceBar
            rotulo="Água consumida"
            usado={fazenda.agua_total - fazenda.agua_disponivel}
            total={fazenda.agua_total}
            tipo="agua"
          />
        </section>
        <section className="space-y-3 rounded border p-4">
          <h3>
            Área livre: {areaLivre} / {areaTotal}
          </h3>
          <ResourceBar
            rotulo="Área ocupada"
            usado={areaTotal - areaLivre}
            total={areaTotal}
            tipo="area"
          />
        </section>
        <section className="rounded border p-4">
          <h3>Valor previsto na maturidade</h3>
          <p className="text-2xl font-semibold">R$ {valor.toFixed(2)}</p>
        </section>
      </div>
      <SearchInput
        valor={busca}
        onBuscar={(v) => {
          setBusca(v);
          setPagina(1);
        }}
        placeholder="Buscar talhão por código"
      />
      <FilterBar
        filtros={[
          {
            nome: "status",
            rotulo: "Estado do talhão",
            tipo: "select",
            opcoes: Object.entries(estados).map(([valor, e]) => ({
              valor,
              rotulo: e.texto,
            })),
          },
        ]}
        valores={{ status: estadoFiltrado }}
        onMudar={(_, v) => {
          setEstadoFiltrado(v);
          setPagina(1);
        }}
        onLimpar={() => {
          setEstadoFiltrado("");
          setBusca("");
          setPagina(1);
        }}
      />
      {!filtrados.length && <EmptyState />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visiveis.map((t) => {
          const p = ativos.find((p) => p.talhao_id === t.id);
          const c = culturas.find((c) => c.id === p?.cultura_id);
          const dias = p ? diasPassados(p.data_plantio, dataAtual) : 0;
          const crescimento =
            c?.dias_crescimento ??
            (p ? diasPassados(p.data_plantio, p.data_prevista_colheita) : 0);
          const progresso =
            crescimento > 0 ? Math.min(100, (dias / crescimento) * 100) : 0;
          const pronto = !!p && (p.status === "pronto" || progresso >= 100);
          const estado = pronto ? "pronto" : t.status;
          return (
            <section key={t.id} className="space-y-3 rounded border p-4">
              <div className="flex justify-between">
                <h3 className="font-medium">Talhão {t.codigo}</h3>
                <StatusBadge status={estado} mapa={estados} />
              </div>
              <p>Área: {t.area}</p>
              {p && (
                <>
                  <p>{p.cultura_nome ?? c?.nome}</p>
                  <div
                    role="progressbar"
                    aria-label={`Crescimento ${t.codigo}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progresso}
                    className="h-2 overflow-hidden rounded bg-muted"
                  >
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${progresso}%` }}
                    />
                  </div>
                  <p>
                    {dias} / {crescimento} dias
                  </p>
                </>
              )}
              {estado === "livre" && onPlantar && (
                <Button onClick={() => onPlantar(t)}>
                  Plantar em {t.codigo}
                </Button>
              )}
              {p && onColher && (
                <Button
                  variant={pronto ? "default" : "outline"}
                  onClick={() => onColher(p)}
                >
                  {pronto ? "Colher" : "Colher antecipadamente"} {t.codigo}
                </Button>
              )}
            </section>
          );
        })}
      </div>
      {filtrados.length > 0 && (
        <Pagination
          pagina={paginaAtual}
          totalPaginas={totalPaginas}
          total={filtrados.length}
          limite={limite}
          onMudarPagina={setPagina}
          onMudarLimite={(v) => {
            setLimite(v);
            setPagina(1);
          }}
        />
      )}
    </div>
  );
}
