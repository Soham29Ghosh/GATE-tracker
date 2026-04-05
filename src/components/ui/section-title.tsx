export function SectionTitle({
  eyebrow,
  title,
  description
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">{eyebrow}</p>
      <div className="space-y-1">
        <h2 className="font-serif text-3xl tracking-tight">{title}</h2>
        <p className="max-w-2xl text-sm text-foreground/70">{description}</p>
      </div>
    </div>
  );
}

