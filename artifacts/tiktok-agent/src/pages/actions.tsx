import { useListActions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IntentBadge } from "@/components/badges";

export default function ActionsLog() {
  const { data: actions, isLoading } = useListActions();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
            <Activity className="text-primary w-8 h-8" /> 
            Actions Log
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Immutable ledger of all AI operations.</p>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)
        ) : actions?.length === 0 ? (
          <div className="text-center p-12 border border-dashed rounded-xl border-border/50 text-muted-foreground">
            No agent actions recorded yet.
          </div>
        ) : (
          actions?.map((action) => (
            <Card key={action.id} className="bg-black border-border/50 overflow-hidden">
              <div className="bg-card/50 px-4 py-3 border-b border-border/50 flex flex-wrap items-center gap-3">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs font-bold text-primary">ACTION_{action.id}</span>
                <div className="w-px h-4 bg-border" />
                <Badge variant="outline" className="font-mono text-[10px] uppercase text-emerald-400 border-emerald-500/20 bg-emerald-500/10">
                  {action.actionType}
                </Badge>
                <IntentBadge intent={action.intent} />
                <span className="text-xs text-muted-foreground ml-auto font-mono">
                  {new Date(action.createdAt).toLocaleString()}
                </span>
              </div>
              <CardContent className="p-0">
                <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                  {JSON.stringify(action, null, 2)}
                </pre>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
