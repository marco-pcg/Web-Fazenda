export const TAXA_COOPERATIVA = 0.05;

type ContribuicaoDistribuicao = {
  id: string;
  quantidade: number;
};

type ParcelaDistribuicao = {
  id: string;
  centavos: number;
};

type ResultadoDistribuicao = {
  brutoCentavos: number;
  taxaCentavos: number;
  liquidoCentavos: number;
  parcelas: ParcelaDistribuicao[];
};

export function calcularDistribuicao(
  valorBruto: number,
  contribuicoes: ContribuicaoDistribuicao[],
): ResultadoDistribuicao {
  const totalQuantidade = contribuicoes.reduce((soma, item) => soma + item.quantidade, 0);
  const brutoCentavos = Math.round(valorBruto * 100);
  const taxaCentavos = Math.round(brutoCentavos * TAXA_COOPERATIVA);
  const liquidoCentavos = brutoCentavos - taxaCentavos;

  if (totalQuantidade <= 0) {
    return { brutoCentavos, taxaCentavos, liquidoCentavos, parcelas: [] };
  }

  const partes = contribuicoes.map((item) => {
    const exato = (liquidoCentavos * item.quantidade) / totalQuantidade;
    return { id: item.id, centavos: Math.floor(exato), fracao: exato % 1 };
  });
  let restante = liquidoCentavos - partes.reduce((soma, item) => soma + item.centavos, 0);
  const ordemDasSobras = [...partes].sort(
    (a, b) => b.fracao - a.fracao || a.id.localeCompare(b.id),
  );
  for (const parte of ordemDasSobras) {
    if (restante === 0) break;
    parte.centavos += 1;
    restante -= 1;
  }

  return {
    brutoCentavos,
    taxaCentavos,
    liquidoCentavos,
    parcelas: partes.map(({ id, centavos }) => ({ id, centavos })),
  };
}
