import { useState } from "react";
import { useListMessages, useCreateMessage, useGenerateDmReply, getListMessagesQueryKey, getGetMessageQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { IntentBadge, StatusBadge } from "@/components/badges";
import { Zap, MessageCirclePlus, Terminal } from "lucide-react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { AgentAction } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Messages() {
  const { data: messages, isLoading } = useListMessages();
  const createMessage = useCreateMessage();
  const generateReply = useGenerateDmReply();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [filterIntent, setFilterIntent] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  
  const [actionResult, setActionResult] = useState<AgentAction | null>(null);

  const form = useForm({
    defaultValues: {
      userId: "u456",
      username: "user" + Math.floor(Math.random() * 1000),
      text: "",
    }
  });

  const onSubmit = (data: any) => {
    createMessage.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "DM simulated successfully" });
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey() });
        form.reset({ ...data, text: "", username: "user" + Math.floor(Math.random() * 1000) });
      }
    });
  };

  const handleGenerate = (id: number) => {
    generateReply.mutate({ id }, {
      onSuccess: (res) => {
        setActionResult(res);
        toast({ title: "Reply generated successfully" });
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMessageQueryKey(id) });
      }
    });
  };

  const filteredMessages = messages?.filter(m => {
    if (filterIntent !== "all" && m.intent !== filterIntent) return false;
    if (filterStatus !== "all" && m.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Direct Messages</h1>
          <p className="text-muted-foreground text-sm">Automated DM funnel execution.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2" variant="secondary">
              <MessageCirclePlus className="w-4 h-4" /> Simulate DM
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Simulate Incoming DM</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message Text</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="How much is this?" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={createMessage.isPending} className="w-full">
                  Inject Payload
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2 items-center pb-2 border-b border-border/50">
        <span className="text-xs font-mono text-muted-foreground uppercase mr-2">Filter Intent:</span>
        {["all", "buying", "question", "support", "unknown"].map(intent => (
          <Badge 
            key={intent} 
            variant={filterIntent === intent ? "default" : "outline"}
            className="cursor-pointer font-mono text-[10px] uppercase cursor-pointer"
            onClick={() => setFilterIntent(intent)}
          >
            {intent}
          </Badge>
        ))}
        
        <div className="w-px h-4 bg-border mx-2" />
        
        <span className="text-xs font-mono text-muted-foreground uppercase mr-2">Status:</span>
        {["all", "pending", "replied", "ignored"].map(status => (
          <Badge 
            key={status} 
            variant={filterStatus === status ? "default" : "outline"}
            className="cursor-pointer font-mono text-[10px] uppercase cursor-pointer"
            onClick={() => setFilterStatus(status)}
          >
            {status}
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)
          ) : filteredMessages?.length === 0 ? (
            <div className="text-center p-12 border border-dashed rounded-xl border-border/50 text-muted-foreground">
              No messages found matching the filters.
            </div>
          ) : (
            filteredMessages?.map((msg) => (
              <Card key={msg.id} className="bg-card/30 backdrop-blur border-border/50 overflow-hidden transition-all hover:bg-card/50">
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">@{msg.username}</span>
                      <IntentBadge intent={msg.intent} />
                      <StatusBadge status={msg.status} />
                      {msg.fromCommentId && (
                        <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground ml-2">FROM_COMMENT:{msg.fromCommentId}</Badge>
                      )}
                      <span className="text-xs text-muted-foreground font-mono ml-auto">
                        CONF: {(msg.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-sm md:text-base">{msg.text}</p>
                    
                    {msg.replyText && (
                      <div className="mt-3 bg-secondary/10 border border-secondary/20 rounded p-3 text-sm">
                        <div className="font-mono text-[10px] text-secondary uppercase mb-1 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Agent Reply
                        </div>
                        {msg.replyText}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-row sm:flex-col gap-2 min-w-[140px] shrink-0">
                    <Button 
                      size="sm" 
                      onClick={() => handleGenerate(msg.id)}
                      disabled={generateReply.isPending || msg.status === 'replied'}
                      className="w-full gap-2 font-mono text-xs uppercase"
                    >
                      <Terminal className="w-3 h-3" />
                      Generate
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <Card className="bg-black border-border shadow-2xl overflow-hidden">
              <div className="bg-muted px-4 py-2 border-b border-border flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                <span className="font-mono text-xs uppercase font-bold tracking-wider">Agent Action Payload</span>
              </div>
              <CardContent className="p-0">
                {actionResult ? (
                  <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(actionResult, null, 2)}
                  </pre>
                ) : (
                  <div className="p-8 text-center text-muted-foreground font-mono text-xs">
                    Awaiting generation...<br/>
                    Click "Generate" on a DM.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
