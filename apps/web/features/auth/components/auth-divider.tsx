import { cn } from "@/lib/utils";

export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="my-6 flex w-full items-center gap-3">
      <div
        role="separator"
        aria-hidden
        className={cn("bg-border h-px min-w-0 flex-1 shrink")}
      />
      <span className="text-muted-foreground shrink-0 text-xs font-medium uppercase">
        {label}
      </span>
      <div
        role="separator"
        aria-hidden
        className={cn("bg-border h-px min-w-0 flex-1 shrink")}
      />
    </div>
  );
}
