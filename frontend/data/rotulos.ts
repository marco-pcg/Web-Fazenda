export function rotuloDe(
  mapa: Record<string, string>,
  id: string | null | undefined,
  prefixo: string,
) {
  if (!id) return "-";
  return mapa[id] ?? `${prefixo} ${id.slice(0, 8)}`;
}

export function formatarDataHora(data: string | null | undefined) {
  if (!data) return "-";
  return new Date(data).toLocaleString("pt-BR");
}
