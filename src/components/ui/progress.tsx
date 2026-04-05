export function Progress({
  value,
  marker
}: {
  value: number;
  marker?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="h-3 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${Math.max(0, Math.min(value, 100))}%` }}
        />
      </div>
      {marker ? <p className="text-xs text-foreground/65">{marker}</p> : null}
    </div>
  );
}

