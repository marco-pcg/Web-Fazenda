const formatoMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatoQuantidade = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 4,
});

export function formatarMoeda(valor: number) {
  return formatoMoeda.format(valor);
}

export function formatarQuantidade(valor: number) {
  return formatoQuantidade.format(valor);
}

export function arredondarCentavos(valor: number) {
  return Math.round(valor * 100) / 100;
}

export function casasDecimais(texto: string) {
  const parte = texto.trim().replace(",", ".").split(".")[1];
  return parte ? parte.length : 0;
}
