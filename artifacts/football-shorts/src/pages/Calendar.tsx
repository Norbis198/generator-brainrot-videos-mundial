import { useState } from "react";
import { useGenerateCalendar } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ArrowLeft, Copy, Check, Download, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORIES = [
  "World Cup", "Champions League", "Messi", "Ronaldo",
  "Goalkeepers", "Crazy Goals", "Football Brainrot", "Penalties",
];

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Calendar() {
  const [topic, setTopic] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const generateCalendar = useGenerateCalendar();
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1, 2, 3]));

  const handleGenerate = (days: 7 | 30) => {
    if (!topic.trim()) {
      toast({ title: "Topic required", description: "Enter a topic first.", variant: "destructive" });
      return;
    }
    generateCalendar.mutate({ data: { topic, days } }, {
      onSuccess: (data) => {
        setExpandedDays(new Set([1, 2, 3]));
        toast({ title: `${days}-day calendar ready!`, description: `${data.calendar.length} days of content planned.` });
      },
      onError: () => toast({ title: "Generation failed", description: "Please try again.", variant: "destructive" }),
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => setCopiedStates((prev) => ({ ...prev, [id]: false })), 2000);
  };

  const toggleDay = (day: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      next.has(day) ? next.delete(day) : next.add(day);
      return next;
    });
  };

  const exportMarkdown = () => {
    if (!generateCalendar.data) return;
    const { topic, days, startDate, calendar } = generateCalendar.data;
    const lines = [`# ${topic} — ${days}-Day Content Calendar`, `> Starting: ${startDate}`, ""];
    for (const d of calendar) {
      lines.push(`## Day ${d.day} — ${d.date}`);
      d.ideas.forEach((idea, i) => lines.push(`${i + 1}. ${idea}`));
      lines.push("");
    }
    downloadFile(lines.join("\n"), `calendar-${topic.toLowerCase().replace(/\s+/g, "-")}.md`, "text/markdown");
  };

  const exportJSON = () => {
    if (!generateCalendar.data) return;
    downloadFile(JSON.stringify(generateCalendar.data, null, 2), `calendar-${Date.now()}.json`, "application/json");
  };

  const calendar = generateCalendar.data?.calendar ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Content Calendar</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Football Short Planning</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setLocation("/")} size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full flex flex-col gap-8">
        <section className="space-y-4">
          <h2 className="text-2xl text-white">Topic</h2>
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-xl blur opacity-30 group-focus-within:opacity-100 transition duration-500" />
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. World Cup 2026, Messi, Champions League..."
              className="relative bg-card border-border h-14 text-lg focus-visible:ring-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wider py-1.5 font-semibold">Quick pick:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setTopic(cat)}
                className="text-xs bg-secondary hover:bg-primary/20 hover:text-primary text-secondary-foreground px-3 py-1 rounded-full transition-colors border border-border hover:border-primary/50"
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Button
              className="flex-1 h-12 shadow-[0_0_15px_hsl(152_100%_50%_/_0.15)] hover:shadow-[0_0_25px_hsl(152_100%_50%_/_0.3)] transition-all"
              onClick={() => handleGenerate(7)}
              disabled={generateCalendar.isPending || !topic.trim()}
            >
              <CalendarDays className="w-4 h-4 mr-2" /> 7-Day Plan
            </Button>
            <Button
              className="flex-1 h-12 bg-primary/20 text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground shadow-[0_0_15px_hsl(152_100%_50%_/_0.2)] transition-all"
              onClick={() => handleGenerate(30)}
              disabled={generateCalendar.isPending || !topic.trim()}
            >
              <CalendarDays className="w-4 h-4 mr-2" /> 30-Day Plan
            </Button>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {generateCalendar.isPending && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full bg-secondary/50 rounded-xl" />
              ))}
            </div>
          )}

          {!generateCalendar.isPending && calendar.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-2xl text-white">{generateCalendar.data?.days}-Day Calendar</h2>
                  <p className="text-sm text-muted-foreground">Starting {generateCalendar.data?.startDate} · {calendar.length * 3} total ideas</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={exportJSON}>
                    <Download className="w-3 h-3 mr-1" /> JSON
                  </Button>
                  <Button variant="outline" size="sm" onClick={exportMarkdown}>
                    <Download className="w-3 h-3 mr-1" /> Markdown
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {calendar.map((day) => (
                  <Card
                    key={day.day}
                    className="bg-card/50 border-border hover:border-primary/30 transition-colors cursor-pointer"
                    onClick={() => toggleDay(day.day)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-display font-bold text-primary">
                            {day.day}
                          </div>
                          <div>
                            <p className="font-semibold text-white text-sm">{day.date}</p>
                            <p className="text-xs text-muted-foreground">{day.ideas.length} ideas</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(day.ideas.join("\n"), `day-${day.day}`);
                            }}
                          >
                            {copiedStates[`day-${day.day}`] ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                          </Button>
                          {expandedDays.has(day.day) ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                        </div>
                      </div>

                      {expandedDays.has(day.day) && (
                        <div className="mt-4 space-y-2 pt-3 border-t border-border/50">
                          {day.ideas.map((idea, i) => (
                            <div key={i} className="flex items-start gap-3 group/idea">
                              <Badge variant="outline" className="mt-0.5 shrink-0 w-6 h-6 p-0 flex items-center justify-center text-xs border-primary/20 text-primary">
                                {i + 1}
                              </Badge>
                              <p className="text-sm text-white/90 flex-1 leading-relaxed">{idea}</p>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 opacity-0 group-hover/idea:opacity-100 transition-opacity shrink-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLocation(`/?idea=${encodeURIComponent(idea)}`);
                                }}
                              >
                                <Zap className="w-3 h-3 text-primary" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.section>
          )}

          {!generateCalendar.isPending && calendar.length === 0 && (
            <div className="text-center py-20 text-muted-foreground bg-card/30 rounded-2xl border border-border/50 border-dashed">
              <CalendarDays className="w-12 h-12 mx-auto opacity-20 mb-4" />
              <p className="text-lg font-medium">No calendar generated yet.</p>
              <p className="text-sm opacity-60">Enter a topic and choose a plan length above.</p>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
