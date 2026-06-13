import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListVideoJobs, useDeleteVideoJob, getListVideoJobsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Video, Trash2, Copy, Check, ExternalLink, Clock, Loader2, CheckCircle2, AlertCircle, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "wouter";

const PLATFORM_CONFIG = {
  runway: { label: "Runway Gen-3", color: "bg-purple-500/20 text-purple-300 border-purple-500/30", url: "https://runwayml.com" },
  kling:  { label: "Kling AI",     color: "bg-blue-500/20 text-blue-300 border-blue-500/30",     url: "https://klingai.com" },
  sora:   { label: "OpenAI Sora",  color: "bg-green-500/20 text-green-300 border-green-500/30",  url: "https://sora.com" },
  luma:   { label: "Luma Dream",   color: "bg-orange-500/20 text-orange-300 border-orange-500/30", url: "https://lumalabs.ai" },
} as const;

const STATUS_CONFIG = {
  queued:     { label: "Queued",     icon: Clock,        color: "text-yellow-400", bg: "bg-yellow-400/10"  },
  processing: { label: "Processing", icon: Loader2,      color: "text-blue-400",   bg: "bg-blue-400/10"   },
  ready:      { label: "Ready",      icon: CheckCircle2, color: "text-primary",    bg: "bg-primary/10"    },
  failed:     { label: "Failed",     icon: XCircle,      color: "text-red-400",    bg: "bg-red-400/10"    },
} as const;

function copyToClipboard(text: string, onDone: () => void) {
  navigator.clipboard.writeText(text).then(onDone).catch(() => {});
}

export default function VideoJobs() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Smart polling: only poll while there are active (queued/processing) jobs
  const { data: jobs = [], isLoading, refetch, isFetching } = useListVideoJobs({
    query: {
      refetchInterval: (query: any) => {
        const data = query.state.data as any[] | undefined;
        if (!data || data.length === 0) return false;
        return data.some((j: any) => j.status === "queued" || j.status === "processing") ? 3000 : false;
      },
    },
  } as Parameters<typeof useListVideoJobs>[0]);

  const deleteMutation = useDeleteVideoJob();

  const handleDelete = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListVideoJobsQueryKey() });
        toast({ title: "Job removed" });
      },
      onError: () => toast({ title: "Failed to remove job", description: "Please try again.", variant: "destructive" }),
    });
  };

  const handleCopy = (text: string, id: string) => {
    copyToClipboard(text, () => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const jobsArr = jobs as any[];
  const counts = {
    queued:     jobsArr.filter((j) => j.status === "queued").length,
    processing: jobsArr.filter((j) => j.status === "processing").length,
    ready:      jobsArr.filter((j) => j.status === "ready").length,
  };
  const hasActive = jobsArr.some((j) => j.status === "queued" || j.status === "processing");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-purple-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(147,51,234,0.3)]">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Video Queue</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">
                AI Video Generation Pipeline
                {hasActive && <span className="ml-2 text-blue-400">● Live</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { void refetch(); }} disabled={isFetching}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
            </Button>
            <Button variant="outline" onClick={() => setLocation("/")} size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-6 space-y-6">
        {/* Status overview */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Queued",     count: counts.queued,     color: "text-yellow-400", border: "border-yellow-500/20" },
            { label: "Processing", count: counts.processing, color: "text-blue-400",   border: "border-blue-500/20" },
            { label: "Ready",      count: counts.ready,      color: "text-primary",    border: "border-primary/20" },
          ].map(({ label, count, color, border }) => (
            <Card key={label} className={`bg-card/40 border ${border}`}>
              <CardContent className="p-4 text-center">
                <p className={`text-3xl font-display ${color}`}>{count}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How it works */}
        <Card className="bg-card/30 border-border/50">
          <CardContent className="p-5">
            <p className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">How it works</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-muted-foreground">
              {[
                { step: "1", text: "Generate a content pack on the home page" },
                { step: "2", text: 'Click "Queue" on any prompt variant' },
                { step: "3", text: "Pick a video platform (Runway, Kling, Sora, Luma)" },
                { step: "4", text: "Copy the ready prompt and paste into your chosen platform" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-start gap-2">
                  <span className="text-primary font-display text-lg leading-none mt-0.5 shrink-0">{step}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Job list */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-card/30 animate-pulse" />)}
          </div>
        ) : jobsArr.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground bg-card/20 rounded-xl border border-dashed border-border">
            <Video className="w-10 h-10 mx-auto opacity-20 mb-3" />
            <p className="text-sm font-medium">No video jobs yet</p>
            <p className="text-xs opacity-60 mt-1 max-w-xs mx-auto">Generate a content pack, then click "Queue" on any prompt variant to start here.</p>
            <Link href="/">
              <Button variant="outline" size="sm" className="mt-4">Go to Generator</Button>
            </Link>
          </div>
        ) : (
          <ScrollArea className="h-[520px]">
            <div className="space-y-3 pr-2">
              <AnimatePresence initial={false}>
                {jobsArr.map((job) => {
                  const platform = PLATFORM_CONFIG[job.platform as keyof typeof PLATFORM_CONFIG];
                  const statusCfg = STATUS_CONFIG[job.status as keyof typeof STATUS_CONFIG];
                  const StatusIcon = statusCfg.icon;
                  const isCopied = copied === job.id;
                  const isConfirmingDelete = confirmDeleteId === job.id;

                  return (
                    <motion.div key={job.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}>
                      <Card className={`border transition-colors ${job.status === "failed" ? "border-red-500/20 bg-red-500/5" : "bg-card/50 border-border hover:border-border/80"}`}>
                        <CardContent className="p-4 space-y-3">
                          {/* Header row */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-white text-sm truncate">{job.title}</p>
                              <p className="text-xs text-muted-foreground truncate mt-0.5 italic">"{job.input}"</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge className={`text-xs border ${platform?.color ?? ""}`}>{platform?.label ?? job.platform}</Badge>
                              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${statusCfg.bg}`}>
                                <StatusIcon className={`w-3 h-3 ${statusCfg.color} ${job.status === "processing" ? "animate-spin" : ""}`} />
                                <span className={statusCfg.color}>{statusCfg.label}</span>
                              </div>

                              {/* Delete / Confirm delete */}
                              {isConfirmingDelete ? (
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    className="h-7 text-xs px-2"
                                    onClick={() => handleDelete(job.id)}
                                    disabled={deleteMutation.isPending}
                                  >
                                    Confirm
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0 text-muted-foreground"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    ✕
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                  onClick={() => handleDelete(job.id)}
                                  title="Remove job"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Progress bar (queued/processing) */}
                          {(job.status === "queued" || job.status === "processing") && (
                            <div className="space-y-1">
                              <Progress value={job.progressPercent} className="h-1.5" />
                              <p className="text-xs text-muted-foreground">
                                {job.progressPercent}% — ready in ~{Math.max(0, job.estimatedSeconds - Math.round((Date.now() - new Date(job.createdAt).getTime()) / 1000))}s
                              </p>
                            </div>
                          )}

                          {/* Ready prompt panel */}
                          {job.status === "ready" && (
                            <div className="bg-background/60 rounded-lg p-3 border border-primary/20 space-y-2">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <p className="text-xs text-primary uppercase tracking-wider font-semibold">{job.promptVariant?.label ?? "Prompt"} — Ready to paste</p>
                                <div className="flex gap-1.5">
                                  <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => handleCopy(job.promptVariant?.prompt ?? "", job.id)}>
                                    {isCopied ? <Check className="w-3 h-3 mr-1 text-primary" /> : <Copy className="w-3 h-3 mr-1" />}
                                    {isCopied ? "Copied!" : "Copy prompt"}
                                  </Button>
                                  {platform?.url && (
                                    <Button variant="outline" size="sm" className="h-6 text-xs px-2" asChild>
                                      <a href={platform.url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-3 h-3 mr-1" /> Open {platform.label}
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{job.promptVariant?.prompt}</p>
                            </div>
                          )}

                          {/* Failed state */}
                          {job.status === "failed" && (
                            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-400/5 px-3 py-2 rounded-lg border border-red-500/20">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>{job.errorMessage ?? "Job failed. Remove it and try queuing again."}</span>
                            </div>
                          )}

                          <p className="text-xs text-muted-foreground/50">Queued {new Date(job.createdAt).toLocaleString()}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </ScrollArea>
        )}
      </main>
    </div>
  );
}
