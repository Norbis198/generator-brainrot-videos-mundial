import { useEffect, useState, useMemo } from "react";
import { useGenerateContent, useGetHistory, useClearHistory, getGetHistoryQueryKey, useGenerateBatch, useCreateVideoJob, useAddScheduleItem } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Copy, Wand2, History, Zap, Check, AlertCircle, Trash2, Lightbulb, Sparkles, ChevronDown, ChevronUp, Trophy, Download, CalendarDays, FolderOpen, BarChart3, Video, CalendarPlus, CalendarCheck, X, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Link } from "wouter";

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const EXAMPLE_PROMPTS = [
  "fan runs onto pitch and scores a goal",
  "Messi vs Ronaldo in a World Cup final",
  "goalkeeper scores from his own box",
  "crazy last-minute goal in World Cup chaos",
  "penalty shootout in the rain at the World Cup final"
];

function ScoreMeter({ score }: { score: number }) {
  const isHigh = score >= 80;
  const isMedium = score >= 60 && score < 80;
  
  const colorClass = isHigh ? "bg-primary" : isMedium ? "bg-yellow-500" : "bg-destructive";
  const glowClass = isHigh ? "shadow-[0_0_15px_hsl(152_100%_50%_/_0.5)]" : "";

  return (
    <div className="w-full flex items-center gap-3" data-testid="score-meter">
      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden relative">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${colorClass} ${glowClass}`}
        />
      </div>
      <div className="font-display text-2xl font-bold tracking-wider w-16 text-right">
        {score}/100
      </div>
    </div>
  );
}

function BatchPackCard({ pack, index, isTop }: { pack: any, index: number, isTop: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  return (
    <Card className={`border-border bg-card overflow-hidden ${isTop ? "border-primary/50 shadow-[0_0_15px_hsl(152_100%_50%_/_0.15)]" : ""}`}>
      <div 
        className="p-4 cursor-pointer hover:bg-white/5 transition-colors flex flex-col gap-3"
        onClick={() => setExpanded(!expanded)}
        data-testid={`batch-card-${index}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display text-lg font-bold ${isTop ? "bg-primary text-primary-foreground shadow-[0_0_10px_hsl(152_100%_50%_/_0.5)]" : "bg-secondary text-muted-foreground"}`}>
              #{index + 1}
            </div>
            <div>
              <h4 className="font-bold text-white leading-none mb-1">{pack.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-1">{pack.rankExplanation}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isTop && (
              <Badge className="bg-primary/20 text-primary border-primary/30 hidden sm:flex">
                <Trophy className="w-3 h-3 mr-1" /> Top Viral Score
              </Badge>
            )}
            <Badge className={
              pack.viralScore >= 80 ? 'bg-primary/20 text-primary border-primary/30' : 
              pack.viralScore >= 60 ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' : 
              'bg-destructive/20 text-destructive border-destructive/30'
            }>
              {pack.viralScore}/100
            </Badge>
            {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </div>
        </div>
        <div className="text-sm font-medium text-white/90">
          "{pack.hook}"
        </div>
      </div>
      
      {expanded && (
        <div className="p-4 pt-0 border-t border-border/50 bg-secondary/20 space-y-4 mt-2">
           {pack.promptVariants.map((v: any) => (
             <div key={v.type} className="bg-card/50 p-3 rounded-lg border border-border/50">
               <div className="flex items-center justify-between mb-2">
                 <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{v.label}</span>
                 <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs px-2"
                    onClick={(e) => { e.stopPropagation(); copyToClipboard(v.prompt, v.type); }}
                 >
                    {copiedStates[v.type] ? <Check className="w-3 h-3 mr-1 text-primary" /> : <Copy className="w-3 h-3 mr-1" />} Copy
                 </Button>
               </div>
               <p className="text-xs font-mono text-white/80">{v.prompt}</p>
             </div>
           ))}
        </div>
      )}
    </Card>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  
  // Batch Generator states
  const [showBatch, setShowBatch] = useState(false);
  const [batchCount, setBatchCount] = useState<number>(10);
  const [batchSort, setBatchSort] = useState<"score" | "brainrot" | "cinematic">("score");

  // Video queue + schedule state
  const [queueVariant, setQueueVariant] = useState<any>(null);
  const [queuePlatform, setQueuePlatform] = useState("runway");
  const [schedulePanel, setSchedulePanel] = useState(false);
  const [schedulePlatform, setSchedulePlatform] = useState("tiktok");
  const [scheduleDate, setScheduleDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  // Track which variants were queued this session to prevent duplicates
  const [queuedThisSession, setQueuedThisSession] = useState<Set<string>>(new Set());

  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const generateMutation = useGenerateContent();
  const batchMutation = useGenerateBatch();
  const { data: history = [], isLoading: isLoadingHistory } = useGetHistory();
  const clearHistoryMutation = useClearHistory();
  const createVideoJobMutation = useCreateVideoJob();
  const addScheduleItemMutation = useAddScheduleItem();

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const ideaParam = searchParams.get("idea");
    if (ideaParam) {
      setInput(ideaParam);
    }
  }, []);

  const handleGenerate = () => {
    if (!input.trim()) {
      toast({
        title: "Input required",
        description: "Please enter a football idea first.",
        variant: "destructive"
      });
      return;
    }
    
    generateMutation.mutate({ data: { input } }, {
      onSuccess: (data) => {
        if (data.promptVariants && data.promptVariants.length > 0) {
          setActiveVariantId(data.promptVariants[0].type);
        }
        // Reset panels and session state on each new generation
        setQueueVariant(null);
        setSchedulePanel(false);
        setQueuedThisSession(new Set());
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
        toast({
          title: "Viral pack generated!",
          description: "Your football content is ready to export."
        });
      },
      onError: () => {
        toast({
          title: "Generation failed",
          description: "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const handleGenerateBatch = () => {
    if (!input.trim()) {
      toast({
        title: "Input required",
        description: "Please enter a football idea first.",
        variant: "destructive"
      });
      return;
    }

    batchMutation.mutate({ data: { input, count: batchCount } }, {
      onSuccess: () => {
        toast({
          title: "Batch generated!",
          description: `Successfully generated ${batchCount} variations.`
        });
      },
      onError: () => {
        toast({
          title: "Batch generation failed",
          description: "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const exportResult = (format: "json" | "txt" | "md") => {
    if (!currentResult) return;
    const ts = Date.now();
    if (format === "json") {
      downloadFile(JSON.stringify(currentResult, null, 2), `viralpitch-${ts}.json`, "application/json");
    } else if (format === "txt") {
      const lines = [
        `HOOK: ${currentResult.hook}`,
        `TITLE: ${currentResult.title}`,
        `VIRAL SCORE: ${currentResult.viralScore}/100`,
        `HASHTAGS: ${currentResult.hashtags.join(" ")}`,
        "",
        "PROMPTS:",
        ...currentResult.promptVariants.map((v: any) => `\n[${v.label}]\n${v.prompt}`),
      ];
      downloadFile(lines.join("\n"), `viralpitch-${ts}.txt`, "text/plain");
    } else {
      const lines = [
        `# ${currentResult.title}`,
        "",
        `**Hook:** ${currentResult.hook}`,
        `**Viral Score:** ${currentResult.viralScore}/100`,
        `**Hashtags:** ${currentResult.hashtags.join(" ")}`,
        "",
        "## Prompts",
        ...currentResult.promptVariants.map((v: any) => `\n### ${v.label}\n\`\`\`\n${v.prompt}\n\`\`\``),
      ];
      downloadFile(lines.join("\n"), `viralpitch-${ts}.md`, "text/markdown");
    }
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
        toast({
          title: "History cleared",
          description: "Your generation history has been deleted."
        });
      }
    });
  };

  const [historyLoadedResult, setHistoryLoadedResult] = useState<any>(null);
  const currentResult = historyLoadedResult || generateMutation.data;

  useEffect(() => {
    if (generateMutation.data) {
      setHistoryLoadedResult(null);
    }
  }, [generateMutation.data]);

  const activeVariant = currentResult?.promptVariants?.find((v: any) => v.type === activeVariantId);

  const sortedBatchPacks = useMemo(() => {
    if (!batchMutation.data?.packs) return [];
    const packs = [...batchMutation.data.packs];
    if (batchSort === "score") {
      packs.sort((a, b) => b.viralScore - a.viralScore);
    } else {
      packs.sort((a, b) => {
        const vA = a.promptVariants.find(v => v.type === batchSort)?.prompt || "";
        const vB = b.promptVariants.find(v => v.type === batchSort)?.prompt || "";
        return vB.length - vA.length;
      });
    }
    return packs;
  }, [batchMutation.data?.packs, batchSort]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden selection:bg-primary selection:text-primary-foreground">
      
      {/* MAIN GENERATOR (Left) */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">ViralPitch</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">AI Shorts Generator</p>
            </div>
          </div>
          <nav className="flex items-center gap-2 flex-wrap">
            <Link href="/ideas" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-primary/50 bg-card">
              <Lightbulb className="w-3.5 h-3.5" /> Ideas
            </Link>
            <Link href="/calendar" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-primary/50 bg-card">
              <CalendarDays className="w-3.5 h-3.5" /> Calendar
            </Link>
            <Link href="/projects" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-primary/50 bg-card">
              <FolderOpen className="w-3.5 h-3.5" /> Projects
            </Link>
            <Link href="/analytics" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-primary/50 bg-card">
              <BarChart3 className="w-3.5 h-3.5" /> Analytics
            </Link>
            <Link href="/video" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-purple-400 transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-purple-400/50 bg-card">
              <Video className="w-3.5 h-3.5" /> Video
            </Link>
            <Link href="/schedule" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-blue-400 transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400/50 bg-card">
              <CalendarCheck className="w-3.5 h-3.5" /> Schedule
            </Link>
            <Link href="/help" className="flex items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors gap-1.5 border border-border px-2.5 py-1.5 rounded-full hover:border-primary/50 bg-card" title="How to use ViralPitch">
              <HelpCircle className="w-3.5 h-3.5" /> Guide
            </Link>
          </nav>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full flex flex-col gap-8">
          
          {/* Input Section */}
          <section className="space-y-4">
            <h2 className="text-2xl text-white flex items-center gap-2">
              <span>The Idea</span>
              <span className="text-primary text-sm font-sans tracking-normal uppercase bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">Step 1</span>
            </h2>
            
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-xl blur opacity-30 group-focus-within:opacity-100 transition duration-500"></div>
              <Textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe a crazy football moment..."
                className="relative bg-card border-border min-h-[120px] text-lg resize-none focus-visible:ring-primary placeholder:text-muted-foreground/50 font-medium"
                data-testid="input-idea"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wider py-1 font-semibold">Inspiration:</span>
              {EXAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setInput(prompt)}
                  className="text-xs bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1 rounded-full transition-colors border border-border hover:border-primary/50"
                  data-testid={`button-example-${i}`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-display tracking-widest uppercase mt-4 shadow-[0_0_20px_hsl(152_100%_50%_/_0.2)] hover:shadow-[0_0_30px_hsl(152_100%_50%_/_0.4)] transition-all"
              onClick={handleGenerate}
              disabled={generateMutation.isPending || !input.trim()}
              data-testid="button-generate"
            >
              {generateMutation.isPending ? (
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="mr-2"
                >
                  <History className="w-5 h-5" />
                </motion.div>
              ) : (
                <Wand2 className="w-5 h-5 mr-2" />
              )}
              {generateMutation.isPending ? "Generating Magic..." : "Generate Viral Pack"}
            </Button>

            {/* Batch Generator Collapsible */}
            <Collapsible open={showBatch} onOpenChange={setShowBatch} className="w-full space-y-2 mt-2 pt-4 border-t border-border/50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-display uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Batch Generator
                </h3>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-xs hover:bg-primary/10 hover:text-primary">
                    {showBatch ? <ChevronUp className="w-4 h-4 mr-2" /> : <ChevronDown className="w-4 h-4 mr-2" />}
                    {showBatch ? "Hide" : "Expand"}
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="space-y-4 pt-2">
                <div className="bg-card/50 border border-border p-4 rounded-xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex gap-2">
                      {[10, 20, 50, 100].map(count => (
                        <Button
                          key={count}
                          variant={batchCount === count ? "default" : "outline"}
                          size="sm"
                          onClick={() => setBatchCount(count)}
                          className={batchCount === count ? "bg-primary text-primary-foreground font-bold shadow-[0_0_10px_hsl(152_100%_50%_/_0.2)]" : "text-muted-foreground border-border"}
                          data-testid={`btn-batch-count-${count}`}
                        >
                          {count}
                        </Button>
                      ))}
                    </div>
                    <Button 
                      onClick={handleGenerateBatch}
                      disabled={batchMutation.isPending || !input.trim()}
                      size="sm"
                      className="w-full sm:w-auto shadow-[0_0_10px_hsl(152_100%_50%_/_0.2)]"
                      data-testid="btn-generate-batch"
                    >
                      {batchMutation.isPending ? "Generating..." : `Generate ${batchCount} Variations`}
                    </Button>
                  </div>

                  {batchMutation.data && sortedBatchPacks.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-border/50">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                         <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Batch Results</h4>
                         <div className="flex flex-wrap gap-2">
                           {["score", "brainrot", "cinematic"].map((sort) => (
                             <button
                               key={sort}
                               onClick={() => setBatchSort(sort as any)}
                               className={`text-xs px-2 py-1 rounded-md uppercase tracking-wider font-semibold transition-colors ${batchSort === sort ? "bg-primary/20 text-primary border border-primary/30" : "bg-background text-muted-foreground hover:text-white border border-border"}`}
                             >
                               {sort === "score" ? "Viral Score" : sort}
                             </button>
                           ))}
                         </div>
                      </div>
                      
                      <ScrollArea className="h-[400px] rounded-lg border border-border/50 bg-background/50 p-4">
                         <div className="space-y-4 pr-3">
                           {sortedBatchPacks.map((pack, idx) => (
                             <BatchPackCard key={idx} pack={pack} index={idx} isTop={idx === 0 && batchSort === "score"} />
                           ))}
                         </div>
                      </ScrollArea>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
            
            {generateMutation.isError && (
              <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3 text-destructive" data-testid="error-state">
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold font-display text-xl uppercase tracking-wide">Error Generating Content</p>
                  <p className="text-sm opacity-90">There was a problem communicating with the AI. Please try again.</p>
                </div>
              </div>
            )}
          </section>

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {currentResult && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 pt-8 border-t border-border"
                data-testid="results-section"
              >
                <div className="flex items-end justify-between">
                  <h2 className="text-3xl text-white flex items-center gap-2">
                    <span>Viral Pack</span>
                    <span className="text-primary text-sm font-sans tracking-normal uppercase bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">Ready</span>
                  </h2>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Viral Potential</p>
                    <ScoreMeter score={currentResult.viralScore} />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap items-center">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider py-1.5 font-semibold">Export:</span>
                  {(["json", "txt", "md"] as const).map((fmt) => (
                    <Button key={fmt} variant="outline" size="sm" className="h-7 text-xs uppercase tracking-wider" onClick={() => exportResult(fmt)}>
                      <Download className="w-3 h-3 mr-1" /> {fmt}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs border-blue-500/40 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500/70 uppercase tracking-wider"
                    onClick={() => setSchedulePanel((v) => !v)}
                  >
                    <CalendarPlus className="w-3 h-3 mr-1" /> Schedule
                  </Button>
                </div>

                {/* Add to Schedule inline panel */}
                <AnimatePresence>
                  {schedulePanel && (
                    <motion.div initial={{ opacity: 0, y: -6, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-blue-950/30 border border-blue-500/20 rounded-xl p-4 space-y-3 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-blue-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <CalendarPlus className="w-3.5 h-3.5" /> Add to Schedule
                        </p>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => setSchedulePanel(false)}>
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Date &amp; Time</p>
                          <input
                            type="datetime-local"
                            value={scheduleDate}
                            onChange={(e) => setScheduleDate(e.target.value)}
                            className="w-full text-xs bg-background border border-border rounded-md px-2 py-1.5 text-foreground"
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Platform</p>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { id: "tiktok", label: "🎵 TikTok" },
                              { id: "youtube_shorts", label: "▶️ YouTube" },
                              { id: "instagram_reels", label: "📸 Instagram" },
                              { id: "twitter", label: "𝕏 Twitter" },
                            ].map(({ id, label }) => (
                              <button
                                key={id}
                                onClick={() => setSchedulePlatform(id)}
                                className={`px-2 py-1 text-xs rounded-md border transition-all ${schedulePlatform === id ? "bg-blue-500/20 border-blue-500/50 text-blue-300" : "border-border text-muted-foreground hover:border-blue-500/30"}`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      {scheduleDate && new Date(scheduleDate) <= new Date() && (
                        <p className="text-xs text-destructive flex items-center gap-1.5">
                          <AlertCircle className="w-3 h-3" /> Please choose a future date and time.
                        </p>
                      )}
                      <Button
                        size="sm"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                        disabled={addScheduleItemMutation.isPending || (!!scheduleDate && new Date(scheduleDate) <= new Date())}
                        onClick={() => {
                          if (!currentResult) return;
                          if (scheduleDate && new Date(scheduleDate) <= new Date()) {
                            toast({ title: "Date must be in the future", variant: "destructive" });
                            return;
                          }
                          addScheduleItemMutation.mutate(
                            {
                              data: {
                                title: currentResult.title,
                                hook: currentResult.hook,
                                hashtags: currentResult.hashtags,
                                input: currentResult.input,
                                viralScore: currentResult.viralScore,
                                promptVariants: currentResult.promptVariants,
                                scheduledAt: new Date(scheduleDate).toISOString(),
                                platform: schedulePlatform as any,
                                notes: "",
                              },
                            },
                            {
                              onSuccess: () => { setSchedulePanel(false); toast({ title: "Scheduled! ✓", description: "View it in the Schedule page." }); },
                              onError: () => toast({ title: "Failed to schedule", description: "Please check the date and try again.", variant: "destructive" }),
                            }
                          );
                        }}
                      >
                        {addScheduleItemMutation.isPending ? "Scheduling…" : <><CalendarPlus className="w-3 h-3 mr-1.5" /> Add to Schedule</>}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Hook & Title */}
                  <div className="space-y-4">
                    <Card className="bg-card/50 border-border shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center justify-between">
                          The Hook (0-2s)
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-muted-foreground hover:text-white"
                            onClick={() => copyToClipboard(currentResult.hook, 'hook')}
                            data-testid="button-copy-hook"
                          >
                            {copiedStates['hook'] ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-lg font-bold text-white leading-tight">"{currentResult.hook}"</p>
                      </CardContent>
                    </Card>

                    <Card className="bg-card/50 border-border shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center justify-between">
                          Video Title
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-muted-foreground hover:text-white"
                            onClick={() => copyToClipboard(currentResult.title, 'title')}
                            data-testid="button-copy-title"
                          >
                            {copiedStates['title'] ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-md text-white font-medium">{currentResult.title}</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-card/50 border-border shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center justify-between">
                          Hashtags
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-6 text-xs"
                            onClick={() => copyToClipboard(currentResult.hashtags.join(' '), 'hashtags')}
                            data-testid="button-copy-hashtags"
                          >
                            {copiedStates['hashtags'] ? <Check className="h-3 w-3 text-primary mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
                            Copy All
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {currentResult.hashtags.map((tag: string, i: number) => (
                          <Badge key={i} variant="secondary" className="bg-secondary/50 text-primary-foreground text-blue-400 font-mono">
                            {tag}
                          </Badge>
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Prompts */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-sans text-muted-foreground uppercase tracking-widest">Image Prompts</p>
                    </div>
                    <div className="flex gap-2 bg-secondary p-1 rounded-lg overflow-x-auto no-scrollbar">
                      {currentResult.promptVariants?.map((variant: any) => (
                        <button
                          key={variant.type}
                          onClick={() => setActiveVariantId(variant.type)}
                          className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md whitespace-nowrap transition-all ${
                            activeVariantId === variant.type 
                              ? "bg-primary text-primary-foreground shadow-sm" 
                              : "text-muted-foreground hover:text-white hover:bg-white/5"
                          }`}
                          data-testid={`tab-variant-${variant.type}`}
                        >
                          {variant.label}
                        </button>
                      ))}
                    </div>

                    {activeVariant && (
                      <motion.div
                        key={activeVariant.type}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="relative group mt-2"
                      >
                        <div className="absolute inset-0 bg-primary/5 rounded-xl border border-primary/20 pointer-events-none"></div>
                        <div className="p-4 relative">
                          <p className="text-sm text-white/90 leading-relaxed font-mono">
                            {activeVariant.prompt}
                          </p>
                          <div className="flex gap-2 mt-4">
                            <Button
                              variant="secondary"
                              className="flex-1 bg-black/40 hover:bg-black/60 border border-white/10"
                              onClick={() => copyToClipboard(activeVariant.prompt, `prompt-${activeVariant.type}`)}
                              data-testid="button-copy-prompt"
                            >
                              {copiedStates[`prompt-${activeVariant.type}`] ? (
                                <><Check className="w-4 h-4 mr-2 text-primary" /> Copied</>
                              ) : (
                                <><Copy className="w-4 h-4 mr-2" /> Copy Prompt</>
                              )}
                            </Button>
                            {currentResult && queuedThisSession.has(`${currentResult.input}:${activeVariant.type}`) ? (
                              <Button
                                variant="outline"
                                className="border-primary/40 text-primary shrink-0 cursor-default"
                                disabled
                                title="Already queued this session"
                                data-testid="button-queue-video-done"
                              >
                                <Check className="w-4 h-4 mr-2" /> Queued
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                className="border-purple-500/40 text-purple-400 hover:bg-purple-500/10 hover:border-purple-500/70 shrink-0"
                                onClick={() => setQueueVariant(queueVariant?.type === activeVariant.type ? null : activeVariant)}
                                data-testid="button-queue-video"
                              >
                                <Video className="w-4 h-4 mr-2" /> Queue
                              </Button>
                            )}
                          </div>

                          {/* Queue Video inline panel */}
                          <AnimatePresence>
                            {queueVariant?.type === activeVariant.type && (
                              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2 p-3 bg-purple-950/30 border border-purple-500/20 rounded-lg space-y-3 overflow-hidden">
                                <div className="flex items-center justify-between">
                                  <p className="text-xs text-purple-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                    <Video className="w-3.5 h-3.5" /> Queue for Video Generation
                                  </p>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => setQueueVariant(null)}>
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {[
                                    { id: "runway", label: "Runway Gen-3" },
                                    { id: "kling",  label: "Kling AI" },
                                    { id: "sora",   label: "OpenAI Sora" },
                                    { id: "luma",   label: "Luma Dream" },
                                  ].map(({ id, label }) => (
                                    <button
                                      key={id}
                                      onClick={() => setQueuePlatform(id)}
                                      className={`px-2 py-1.5 text-xs rounded-md border transition-all ${queuePlatform === id ? "bg-purple-500/20 border-purple-500/50 text-purple-300" : "border-border text-muted-foreground hover:border-purple-500/30"}`}
                                    >
                                      {label}
                                    </button>
                                  ))}
                                </div>
                                <Button
                                  size="sm"
                                  className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs"
                                  disabled={createVideoJobMutation.isPending}
                                  onClick={() => {
                                    if (!currentResult) return;
                                    createVideoJobMutation.mutate(
                                      { data: { input: currentResult.input, title: currentResult.title, hook: currentResult.hook, promptVariant: queueVariant, platform: queuePlatform as any } },
                                      {
                                        onSuccess: () => {
                                          if (currentResult) {
                                            setQueuedThisSession(prev => new Set([...prev, `${currentResult.input}:${queueVariant.type}`]));
                                          }
                                          setQueueVariant(null);
                                          toast({ title: "Queued! ✓", description: "Check the Video Queue page to track progress." });
                                        },
                                        onError: () => toast({ title: "Failed to queue video", description: "Please try again.", variant: "destructive" }),
                                      }
                                    );
                                  }}
                                >
                                  <Video className="w-3 h-3 mr-1.5" /> Queue on {({ runway: "Runway", kling: "Kling", sora: "Sora", luma: "Luma" } as Record<string, string>)[queuePlatform] ?? queuePlatform}
                                </Button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
          
        </main>
      </div>

      {/* HISTORY PANEL (Right) */}
      <div className="w-full md:w-80 lg:w-96 border-l border-border bg-card/30 flex flex-col h-[50vh] md:h-screen">
        <div className="p-4 border-b border-border flex items-center justify-between bg-card/50 backdrop-blur sticky top-0">
          <h3 className="font-display text-xl uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            History
          </h3>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleClearHistory}
            disabled={clearHistoryMutation.isPending || history.length === 0}
            data-testid="button-clear-history"
          >
            <Trash2 className="w-3 h-3 mr-1" /> Clear
          </Button>
        </div>
        
        <ScrollArea className="flex-1 p-4">
          {isLoadingHistory ? (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="h-24 bg-secondary/50 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground pt-12">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                <History className="w-6 h-6 opacity-50" />
              </div>
              <p className="text-sm font-medium">No generation history yet</p>
              <p className="text-xs opacity-70">Your past ideas will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setHistoryLoadedResult(item);
                    setInput(item.input);
                    if (item.promptVariants?.length > 0) setActiveVariantId(item.promptVariants[0].type);
                  }}
                  className="w-full text-left p-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:bg-secondary/50 transition-all group"
                  data-testid={`history-item-${item.id}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-muted-foreground font-mono">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                      item.viralScore >= 80 ? 'bg-primary/20 text-primary' : 
                      item.viralScore >= 60 ? 'bg-yellow-500/20 text-yellow-500' : 
                      'bg-destructive/20 text-destructive'
                    }`}>
                      {item.viralScore}
                    </span>
                  </div>
                  <p className="text-sm text-white line-clamp-2 leading-snug font-medium group-hover:text-primary transition-colors">
                    {item.input}
                  </p>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

    </div>
  );
}
