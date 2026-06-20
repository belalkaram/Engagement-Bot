import { useState } from "react";
import { useListComments, useCreateComment, useGenerateCommentReply, useMarkCommentHandled, getListCommentsQueryKey, getGetCommentQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { IntentBadge, StatusBadge } from "@/components/badges";
import { Zap, CheckCircle2, MessageSquarePlus, Terminal } from "lucide-react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { AgentAction } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Comments() {
  const { data: comments, isLoading } = useListComments();
  const createComment = useCreateComment();
  const generateReply = useGenerateCommentReply();
  const markHandled = useMarkCommentHandled();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [filterIntent, setFilterIntent] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  
  const [actionResult, setActionResult] = useState<AgentAction | null>(null);

  const form = useForm({
    defaultValues: {
      videoId: "v123",
      userId: "u456",
      username: "user" + Math.floor(Math.random() * 1000),
      text: "",
    }
  });

  const onSubmit = (data: any) => {
    createComment.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Comment simulated successfully" });
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey() });
        form.reset({ ...data, text: "", username: "user" + Math.floor(Math.random() * 1000) });
      }
    });
  };

  const handleGenerate = (id: number) => {
    generateReply.mutate({ id }, {
      onSuccess: (res) => {
        setActionResult(res);
        toast({ title: "Reply generated successfully" });
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCommentQueryKey(id) });
      }
    });
  };

  const handleMarkHandled = (id: number) => {
    markHandled.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Marked as handled" });
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCommentQueryKey(id) });
      }
    });
  };

  const filteredComments = comments?.filter(c => {
    if (filterIntent !== "all" && c.intent !== filterIntent) return false;
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Comments Inbox</h1>
          <p className="text-muted-foreground text-sm">Real-time classification and response generation.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <MessageSquarePlus className="w-4 h-4" /> Simulate Comment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Simulate Incoming Comment</DialogTitle>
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
                      <FormLabel>Comment Text</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Wow where can I buy this?" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={createComment.isPending} className="w-full">
                  Inject Payload
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2 items-center pb-2 border-b border-border/50">
        <span className="text-xs font-mono text-muted-foreground uppercase mr-2">Filter Intent:</span>
        {["all", "engagement", "question", "buying", "negative", "viral", "unknown"].map(intent => (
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
        {["all", "pending", "handled", "ignored"].map(status => (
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
          ) : filteredComments?.length === 0 ? (
            <div className="text-center p-12 border border-dashed rounded-xl border-border/50 text-muted-foreground">
              No comments found matching the filters.
            </div>
          ) : (
            filteredComments?.map((comment) => (
              <Card key={comment.id} className="bg-card/30 backdrop-blur border-border/50 overflow-hidden transition-all hover:bg-card/50">
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">@{comment.username}</span>
                      <IntentBadge intent={comment.intent} />
                      <StatusBadge status={comment.status} />
                      <span className="text-xs text-muted-foreground font-mono ml-auto">
                        CONF: {(comment.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-sm md:text-base">{comment.text}</p>
                    
                    {comment.publicReply && (
                      <div className="mt-3 bg-primary/10 border border-primary/20 rounded p-3 text-sm">
                        <div className="font-mono text-[10px] text-primary uppercase mb-1 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Agent Reply
                        </div>
                        {comment.publicReply}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-row sm:flex-col gap-2 min-w-[140px] shrink-0">
                    <Button 
                      size="sm" 
                      onClick={() => handleGenerate(comment.id)}
                      disabled={generateReply.isPending}
                      className="w-full gap-2 font-mono text-xs uppercase"
                    >
                      <Terminal className="w-3 h-3" />
                      Generate
                    </Button>
                    {comment.status === "pending" && (
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => handleMarkHandled(comment.id)}
                        disabled={markHandled.isPending}
                        className="w-full gap-2 font-mono text-xs uppercase"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Mark Handled
                      </Button>
                    )}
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
                    Click "Generate" on a comment.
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
