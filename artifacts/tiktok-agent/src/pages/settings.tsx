import { useEffect } from "react";
import { useGetAccount, useUpdateAccount } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings as SettingsIcon, Save } from "lucide-react";

export default function Settings() {
  const { data: account, isLoading } = useGetAccount();
  const updateAccount = useUpdateAccount();
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      accountName: "",
      niche: "",
      tone: "casual",
      language: "en",
      businessInfo: "",
      faqData: "",
      conversionGoal: "engagement",
    }
  });

  useEffect(() => {
    if (account) {
      form.reset({
        accountName: account.accountName,
        niche: account.niche,
        tone: account.tone,
        language: account.language,
        businessInfo: account.businessInfo,
        faqData: account.faqData,
        conversionGoal: account.conversionGoal,
      });
    }
  }, [account, form]);

  const onSubmit = (data: any) => {
    updateAccount.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Account configuration updated successfully" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary" />
          Agent Configuration
        </h1>
        <p className="text-muted-foreground text-sm mt-1">System parameters for AI intent classification and generation.</p>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="uppercase tracking-wider text-sm font-bold text-primary">Core Profile</CardTitle>
          <CardDescription>Define the brand identity the agent will represent.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>TikTok Handle</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="niche"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content Niche</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Dropshipping, Fashion, Tech" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="tone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agent Tone</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select tone" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="sales">Sales</SelectItem>
                          <SelectItem value="luxury">Luxury</SelectItem>
                          <SelectItem value="educational">Educational</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conversionGoal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Conversion Goal</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select goal" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sales">Sales</SelectItem>
                          <SelectItem value="leads">Leads</SelectItem>
                          <SelectItem value="engagement">Engagement</SelectItem>
                          <SelectItem value="support">Support</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. en, es, fr" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="businessInfo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Context</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="h-24 font-mono text-xs" placeholder="Describe the business, products, pricing..." />
                    </FormControl>
                    <FormDescription>Injected into the agent prompt context.</FormDescription>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="faqData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>FAQ Knowledge Base</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="h-32 font-mono text-xs" placeholder="Q: Do you ship internationally? A: Yes, we ship worldwide." />
                    </FormControl>
                    <FormDescription>Used by the agent to answer common questions automatically.</FormDescription>
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4 border-t border-border/50">
                <Button type="submit" disabled={updateAccount.isPending} className="gap-2 font-mono uppercase text-xs font-bold tracking-wider">
                  <Save className="w-4 h-4" />
                  Save Configuration
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
