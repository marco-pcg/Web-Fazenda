type ResourceBarProps = {
  rotulo: string;
  usado: number;
  total: number;
  tipo: "agua" | "area";
};
export function ResourceBar({ rotulo, usado, total, tipo }: ResourceBarProps) {
  const percentual =
    total > 0 ? Math.max(0, Math.min(100, (usado / total) * 100)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-4 text-sm">
        <span>{rotulo}</span>
        <span>
          {usado} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={rotulo}
        aria-valuenow={Math.max(0, Math.min(usado, total))}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, total)}
        aria-valuetext={`${usado} de ${total}`}
        className="h-2 overflow-hidden rounded bg-muted"
      >
        <div
          className={
            tipo === "agua" ? "h-full bg-blue-500" : "h-full bg-green-500"
          }
          style={{ width: `${percentual}%` }}
        />
      </div>
      {usado > total && (
        <p className="text-sm text-destructive">Consumo acima do disponível</p>
      )}
    </div>
  );
}
