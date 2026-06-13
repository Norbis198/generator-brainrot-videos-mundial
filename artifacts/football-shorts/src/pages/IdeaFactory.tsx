import { useState } from "react";
import { useGenerateIdeas } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Sparkles, Copy, Check, ArrowLeft, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function IdeaFactory() {
  const [topic, setTopic] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const generateIdeas = useGenerateIdeas();
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const handleGenerate = (count: number) => {
    if (!topic.trim()) {
      toast({
        title: "Topic required",
        description: "Please enter a topic first.",
        variant: "destructive"
      });
      return;
    }
    generateIdeas.mutate({ data: { topic, count } }, {
      onSuccess: () => {
        toast({
          title: "Ideas generated!",
          description: `Generated ${count} viral ideas.`
        });
      },
      onError: () => {
        toast({
          title: "Generation failed",
          description: "Could not generate ideas. Please try again.",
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

  const handleUseThis = (idea: string) => {
    setLocation(`/?idea=${encodeURIComponent(idea)}`);
  };

  const ideas = generateIdeas.data?.ideas || [];

  const CATEGORIES = [
    { label: "World Cup", value: "World Cup" },
    { label: "Champions League", value: "Champions League" },
    { label: "Messi", value: "Messi" },
    { label: "Ronaldo", value: "Ronaldo" },
    { label: "Goalkeepers", value: "Goalkeepers" },
    { label: "Crazy Goals", value: "Crazy Goals" },
    { label: "Football Brainrot", value: "Football Brainrot" },
    { label: "Penalties", value: "Penalties" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-hidden selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Idea Factory</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Viral Concept Generator</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setLocation("/")} data-testid="link-home">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Generator
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full flex flex-col gap-8 overflow-y-auto">
        <section className="space-y-4">
          <h2 className="text-2xl text-white flex items-center gap-2">
            <span>Topic</span>
            <span className="text-primary text-sm font-sans tracking-normal uppercase bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">Input</span>
          </h2>
          
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-xl blur opacity-30 group-focus-within:opacity-100 transition duration-500"></div>
            <Input 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. World Cup, Messi, goalkeeper moments..."
              className="relative bg-card border-border h-14 text-lg focus-visible:ring-primary placeholder:text-muted-foreground/50 font-medium"
              data-testid="input-topic"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wider py-1.5 font-semibold shrink-0">Category:</span>
            {CATEGORIES.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setTopic(value)}
                className={`text-xs px-3 py-1 rounded-full transition-colors border font-medium ${topic === value ? "bg-primary/20 text-primary border-primary/50" : "bg-secondary hover:bg-primary/10 hover:text-primary text-secondary-foreground border-border hover:border-primary/30"}`}
                data-testid={`button-category-${value.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button 
              className="flex-1 h-12 shadow-[0_0_15px_hsl(152_100%_50%_/_0.15)] hover:shadow-[0_0_25px_hsl(152_100%_50%_/_0.3)] transition-all"
              onClick={() => handleGenerate(1)}
              disabled={generateIdeas.isPending || !topic.trim()}
              data-testid="button-gen-1"
            >
              1 Idea
            </Button>
            <Button 
              className="flex-1 h-12 shadow-[0_0_15px_hsl(152_100%_50%_/_0.15)] hover:shadow-[0_0_25px_hsl(152_100%_50%_/_0.3)] transition-all"
              onClick={() => handleGenerate(20)}
              disabled={generateIdeas.isPending || !topic.trim()}
              data-testid="button-gen-20"
            >
              20 Ideas
            </Button>
            <Button 
              className="flex-1 h-12 bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 hover:text-white shadow-[0_0_15px_hsl(152_100%_50%_/_0.2)] hover:shadow-[0_0_25px_hsl(152_100%_50%_/_0.4)] transition-all"
              onClick={() => handleGenerate(50)}
              disabled={generateIdeas.isPending || !topic.trim()}
              data-testid="button-gen-50"
            >
              <Sparkles className="w-4 h-4 mr-2" /> 50 Viral Ideas
            </Button>
          </div>
        </section>

        <section className="space-y-6 pt-4">
          <h2 className="text-2xl text-white flex items-center gap-2">
            <span>Results</span>
          </h2>
          
          {generateIdeas.isPending ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1,2,3,4,5,6].map(i => (
                <Skeleton key={i} className="h-32 w-full bg-secondary/50 rounded-xl" />
              ))}
            </div>
          ) : ideas.length > 0 ? (
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
            >
              {ideas.map((idea, i) => (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 }
                  }}
                >
                  <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors h-full flex flex-col group">
                    <CardContent className="p-5 flex-1 flex flex-col">
                      <p className="text-white/90 font-medium leading-relaxed flex-1 mb-4">{idea}</p>
                      <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="flex-1 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                          onClick={() => handleUseThis(idea)}
                          data-testid={`button-use-idea-${i}`}
                        >
                          <Zap className="w-3 h-3 mr-2" /> Use This
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-10 p-0"
                          onClick={() => copyToClipboard(idea, `idea-${i}`)}
                          data-testid={`button-copy-idea-${i}`}
                        >
                          {copiedStates[`idea-${i}`] ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16 text-muted-foreground bg-card/30 rounded-2xl border border-border/50 border-dashed">
              <Lightbulb className="w-12 h-12 mx-auto opacity-20 mb-4" />
              <p className="text-lg font-medium">No ideas generated yet.</p>
              <p className="text-sm opacity-60">Enter a topic and select an option above.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
