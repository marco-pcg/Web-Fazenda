import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  mensagem: string;
  onTentarNovamente?: () => void;
};

export function ErrorState({ mensagem, onTentarNovamente }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 p-10 text-center"
    >
      <CircleAlert className="size-10 text-destructive" aria-hidden="true" />
      <p className="font-medium">{mensagem}</p>
      {onTentarNovamente && (
        <Button variant="outline" onClick={onTentarNovamente}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
