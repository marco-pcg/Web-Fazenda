import { limiteCurva, pontosCurva } from "@/data/cotacoes/cotacao";
import { formatarMoeda, formatarQuantidade } from "@/data/moeda";

type CurvaPrecoProps = {
  nome: string;
  precoBase: number;
  sensibilidade: number;
  quantidadeVendida: number;
  precoAtual: number;
  quantidadeSimulada?: number;
  precoSimulado?: number;
};

const largura = 520;
const altura = 240;
const margem = { esquerda: 64, direita: 16, topo: 16, base: 36 };

export function CurvaPreco({
  nome,
  precoBase,
  sensibilidade,
  quantidadeVendida,
  precoAtual,
  quantidadeSimulada,
  precoSimulado,
}: CurvaPrecoProps) {
  const limite = limiteCurva(sensibilidade, quantidadeVendida + (quantidadeSimulada ?? 0));
  const larguraUtil = largura - margem.esquerda - margem.direita;
  const alturaUtil = altura - margem.topo - margem.base;

  function posicaoX(quantidade: number) {
    return margem.esquerda + (quantidade / limite) * larguraUtil;
  }

  function posicaoY(preco: number) {
    return margem.topo + alturaUtil - (preco / precoBase) * alturaUtil;
  }

  const linha = pontosCurva(precoBase, sensibilidade, limite)
    .map((ponto) => `${posicaoX(ponto.quantidade).toFixed(1)},${posicaoY(ponto.preco).toFixed(1)}`)
    .join(" ");

  const temSimulacao =
    quantidadeSimulada !== undefined && quantidadeSimulada > 0 && precoSimulado !== undefined;

  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      role="img"
      aria-label={`Curva de preço de ${nome}`}
      className="h-auto w-full text-foreground"
    >
      <line
        x1={margem.esquerda}
        y1={margem.topo}
        x2={margem.esquerda}
        y2={altura - margem.base}
        stroke="currentColor"
        strokeOpacity="0.3"
      />
      <line
        x1={margem.esquerda}
        y1={altura - margem.base}
        x2={largura - margem.direita}
        y2={altura - margem.base}
        stroke="currentColor"
        strokeOpacity="0.3"
      />
      <text x={margem.esquerda - 8} y={margem.topo + 4} textAnchor="end" fontSize="11" fill="currentColor">
        {formatarMoeda(precoBase)}
      </text>
      <text x={margem.esquerda - 8} y={altura - margem.base} textAnchor="end" fontSize="11" fill="currentColor">
        R$ 0
      </text>
      <text x={margem.esquerda} y={altura - 12} textAnchor="start" fontSize="11" fill="currentColor">
        0
      </text>
      <text x={largura - margem.direita} y={altura - 12} textAnchor="end" fontSize="11" fill="currentColor">
        {formatarQuantidade(Math.round(limite))} vendidos
      </text>
      <polyline
        points={linha}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.6"
      />
      <circle
        data-testid="ponto-atual"
        cx={posicaoX(quantidadeVendida)}
        cy={posicaoY(precoAtual)}
        r="6"
        className="fill-primary stroke-background"
        strokeWidth="2"
      >
        <title>{`Preço atual: ${formatarMoeda(precoAtual)}`}</title>
      </circle>
      {temSimulacao && (
        <circle
          data-testid="ponto-simulado"
          cx={posicaoX(quantidadeVendida + quantidadeSimulada)}
          cy={posicaoY(precoSimulado)}
          r="6"
          className="fill-background stroke-primary"
          strokeWidth="2"
        >
          <title>{`Preço depois da venda: ${formatarMoeda(precoSimulado)}`}</title>
        </circle>
      )}
    </svg>
  );
}
