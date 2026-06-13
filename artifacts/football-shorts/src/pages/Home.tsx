import { useEffect } from "react";
import { useGenerateContent, useGetHistory, useClearHistory, getGetHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Copy, Wand2, History, Zap, Check, AlertCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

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

export default function Home() {
  const [input, setInput] = useState("");
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const generateMutation = useGenerateContent();
  const { data: history = [], isLoading: isLoadingHistory } = useGetHistory();
  const clearHistoryMutation = useClearHistory();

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

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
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

  const loadFromHistory = (item: any) => {
    // Set the state as if it was just generated
    generateMutation.reset();
    queryClient.setQueryData(["currentGeneration"], item); // Just an internal way if we wanted to use react-query for current state
    setInput(item.input);
    if (item.promptVariants && item.promptVariants.length > 0) {
      setActiveVariantId(item.promptVariants[0].type);
    }
  };

  // We either use the mutation data, or if loaded from history we could set a local state. 
  // For simplicity, let's keep a local state of "currentResult"
  const [historyLoadedResult, setHistoryLoadedResult] = useState<any>(null);
  
  const currentResult = historyLoadedResult || generateMutation.data;

  // Whenever mutation succeeds, clear the history loaded result
  useEffect(() => {
    if (generateMutation.data) {
      setHistoryLoadedResult(null);
    }
  }, [generateMutation.data]);

  const activeVariant = currentResult?.promptVariants?.find((v: any) => v.type === activeVariantId);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden selection:bg-primary selection:text-primary-foreground">
      
      {/* MAIN GENERATOR (Left) */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">ViralPitch</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">AI Shorts Generator</p>
            </div>
          </div>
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
                          <Button
                            variant="secondary"
                            className="w-full mt-4 bg-black/40 hover:bg-black/60 border border-white/10"
                            onClick={() => copyToClipboard(activeVariant.prompt, `prompt-${activeVariant.type}`)}
                            data-testid="button-copy-prompt"
                          >
                            {copiedStates[`prompt-${activeVariant.type}`] ? (
                              <><Check className="w-4 h-4 mr-2 text-primary" /> Copied</>
                            ) : (
                              <><Copy className="w-4 h-4 mr-2" /> Copy Prompt</>
                            )}
                          </Button>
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
