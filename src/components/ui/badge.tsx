import { cn } from "@/lib/utils";

const toneMap = {
  default: "bg-muted text-foreground",
  accent: "bg-accent/10 text-accent",
  success: "bg-success/10 text-success",
  warning: "bg-accent-soft text-accent",
  danger: "bg-danger/10 text-danger"
};

export function Badge({
  children,
  tone = "default",
  className
}: {
  children: React.ReactNode;
  tone?: keyof typeof toneMap;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
        toneMap[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

