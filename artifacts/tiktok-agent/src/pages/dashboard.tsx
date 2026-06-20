import { useGetStats, useListComments, useListMessages } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, MessageCircle, Activity, Zap, TrendingUp, AlertCircle } from "lucide-react";
import { IntentBadge, StatusBadge } from "@/components/badges";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStats();
  const { data: comments, isLoading: commentsLoading } = useListComments();
  const { data: messages, isLoading: messagesLoading } = useListMessages();

  if (statsLoading || commentsLoading || messagesLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Mission Control</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Comments",
      value: stats?.totalComments || 0,
      subValue: `${stats?.pendingComments || 0} pending`,
      icon: MessageSquare,
      color: "text-blue-400",
    },
    {
      title: "Total Messages",
      value: stats?.totalMessages || 0,
      subValue: `${stats?.pendingMessages || 0} pending`,
      icon: MessageCircle,
      color: "text-purple-400",
    },
    {
      title: "Conversion Rate",
      value: `${(stats?.conversionRate || 0).toFixed(1)}%`,
      subValue: "Buying intent to DM",
      icon: TrendingUp,
      color: "text-emerald-400",
    },
    {
      title: "Actions Taken",
      value: stats?.totalActions || 0,
      subValue: "AI operations",
      icon: Activity,
      color: "text-primary",
    },
  ];

  const intentData = stats?.intentBreakdown ? Object.entries(stats.intentBreakdown).map(([name, value]) => ({
    name: name.toUpperCase(),
    value
  })) : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight uppercase">Mission Control</h1>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-muted-foreground font-mono">SYSTEM_NOMINAL</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.subValue}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle className="text-sm font-medium uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Intent Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }} axisLine={false} tickLine={false} />
                <RechartsTooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle className="text-sm font-medium uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              Recent Pending Comments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {comments?.filter(c => c.status === "pending").slice(0, 4).map(comment => (
                <div key={comment.id} className="flex items-start justify-between p-3 rounded-md bg-white/5 border border-white/5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">@{comment.username}</span>
                      <IntentBadge intent={comment.intent} />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">{comment.text}</p>
                  </div>
                  <StatusBadge status={comment.status} />
                </div>
              ))}
              {(!comments || comments.filter(c => c.status === "pending").length === 0) && (
                <div className="text-center p-4 text-sm text-muted-foreground">No pending comments.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
