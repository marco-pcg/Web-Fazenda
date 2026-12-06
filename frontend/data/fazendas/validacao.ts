import { validarFormulario, type Campo, type Valores } from "@/data/formulario";
export function validarCadastro(campos: Campo[], valores: Valores) {
  const erros = Object.values(validarFormulario(campos, valores));
  for (const c of campos) {
    if (
      c.tipo === "numero" &&
      String(valores[c.nome] ?? "") !== "" &&
      !Number.isFinite(Number(valores[c.nome]))
    )
      erros.push(`${c.rotulo} deve ser um número finito`);
    if (
      [
        "agua_total",
        "area",
        "area_por_unidade",
        "agua_por_unidade",
        "dias_crescimento",
      ].includes(c.nome) &&
      !Number.isInteger(Number(valores[c.nome]))
    )
      erros.push(`${c.rotulo} deve ser inteiro`);
  }
  if (
    valores.codigo !== undefined &&
    !/^[A-Z][0-9]+$/.test(String(valores.codigo))
  )
    erros.push(
      "Código deve ter uma letra maiúscula seguida de números, como A1",
    );
  return erros;
}
