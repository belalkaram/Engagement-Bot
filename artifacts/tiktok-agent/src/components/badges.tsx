import { Badge } from "./ui/badge";

export function IntentBadge({ intent }: { intent: string }) {
  const intentColors: Record<string, string> = {
    engagement: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    question: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    buying: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    negative: "bg-destructive/10 text-destructive border-destructive/20",
    viral: "bg-primary/10 text-primary border-primary/20",
    support: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    unknown: "bg-muted text-muted-foreground border-muted",
  };

  const className = intentColors[intent?.toLowerCase()] || intentColors.unknown;

  return (
    <Badge variant="outline" className={`font-mono uppercase tracking-wider text-[10px] px-2 py-0.5 ${className}`}>
      {intent}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    handled: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    replied: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    ignored: "bg-muted text-muted-foreground border-muted",
  };

  const className = statusColors[status?.toLowerCase()] || statusColors.ignored;

  return (
    <Badge variant="outline" className={`font-mono uppercase tracking-wider text-[10px] px-2 py-0.5 ${className}`}>
      {status}
    </Badge>
  );
}
