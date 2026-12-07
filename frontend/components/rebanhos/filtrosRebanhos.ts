import type { Filtro } from "@/components/shared/FilterBar";
import type { Opcao } from "@/data/formulario";
import { opcoesSaude } from "@/data/rebanhos/rebanho";

export function filtrosRebanhos(fazendas: Opcao[], especies: Opcao[]): Filtro[] {
  return [
    { nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", opcoes: fazendas },
    { nome: "especie_id", rotulo: "Espécie", tipo: "select", opcoes: especies },
    { nome: "saude", rotulo: "Saúde", tipo: "select", opcoes: opcoesSaude },
  ];
}
