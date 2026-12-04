import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Campo, ValorCampo } from "@/data/formulario";

type CampoFormularioProps = {
  campo: Campo;
  valor: ValorCampo;
  erro?: string;
  onMudar: (valor: ValorCampo) => void;
};

const tiposInput = {
  texto: "text",
  numero: "number",
  email: "email",
  senha: "password",
  data: "date",
  uuid: "text",
};

export function CampoFormulario({
  campo,
  valor,
  erro,
  onMudar,
}: CampoFormularioProps) {
  const id = `campo-${campo.nome}`;
  const idErro = `${id}-erro`;
  const rotulo = `${campo.rotulo}${campo.obrigatorio ? " *" : ""}`;

  function renderizarEntrada() {
    if (campo.tipo === "checkbox") {
      return (
        <div className="flex items-center gap-2">
          <Checkbox
            id={id}
            checked={valor === true}
            aria-invalid={!!erro}
            onCheckedChange={(marcado) => onMudar(marcado === true)}
          />
          <Label htmlFor={id}>{rotulo}</Label>
        </div>
      );
    }

    if (campo.tipo === "multiselect") {
      const selecionados = Array.isArray(valor) ? valor : [];
      return (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">{rotulo}</legend>
          {campo.opcoes?.map((opcao) => (
            <div key={opcao.valor} className="flex items-center gap-2">
              <Checkbox
                id={`${id}-${opcao.valor}`}
                checked={selecionados.includes(opcao.valor)}
                onCheckedChange={(marcado) =>
                  onMudar(
                    marcado === true
                      ? [...selecionados, opcao.valor]
                      : selecionados.filter((item) => item !== opcao.valor),
                  )
                }
              />
              <Label htmlFor={`${id}-${opcao.valor}`}>{opcao.rotulo}</Label>
            </div>
          ))}
        </fieldset>
      );
    }

    if (campo.tipo === "select") {
      return (
        <>
          <Label htmlFor={id}>{rotulo}</Label>
          <Select value={String(valor)} onValueChange={onMudar}>
            <SelectTrigger id={id} className="w-full" aria-invalid={!!erro}>
              <SelectValue placeholder={campo.placeholder ?? "Selecione"} />
            </SelectTrigger>
            <SelectContent>
              {campo.opcoes?.map((opcao) => (
                <SelectItem key={opcao.valor} value={opcao.valor}>
                  {opcao.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      );
    }

    return (
      <>
        <Label htmlFor={id}>{rotulo}</Label>
        <Input
          id={id}
          type={tiposInput[campo.tipo]}
          step={campo.tipo === "numero" ? "any" : undefined}
          placeholder={campo.placeholder}
          value={String(valor)}
          aria-invalid={!!erro}
          aria-describedby={erro ? idErro : undefined}
          onChange={(evento) => onMudar(evento.target.value)}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {renderizarEntrada()}
      {erro && (
        <p id={idErro} className="text-sm text-destructive">
          {erro}
        </p>
      )}
    </div>
  );
}
