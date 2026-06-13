import { useGetAnalytics } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, ArrowLeft, Zap, Hash, Trophy, Tag, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORY_COLORS: Record<string, string> = {
  "World Cup": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  "Messi": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Ronaldo": "bg-red-500/20 text-red-400 border-red-500/30",
  "Champions League": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "Goalkeepers": "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  "Crazy Goals": "bg-orange-500/20 text-orange-400 border-orange-500/30",
  "Football Brainrot": "bg-pink-500/20 text-pink-400 border-pink-500/30",
  "Penalties": "bg-green-500/20 text-green-400 border-green-500/30",
  "General Football": "bg-secondary text-muted-foreground border-border",
};

function ScoreBar({ score, max }: { score: number; max: number }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  const color = score >= 80 ? "bg-primary" : score >= 60 ? "bg-yellow-500" : "bg-muted-foreground";
  return (
    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`h-full ${color}`}
      />
    </div>
  );
}

function CountBar({ count, max }: { count: number; max: number }) {
  const pct = max > 0 ? (count / max) * 100 : 0;
  return (
    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="h-full bg-primary/60"
      />
    </div>
  );
}

export default function Analytics() {
  const [, setLocation] = useLocation();
  const { data, isLoading, refetch } = useGetAnalytics();

  const topKeywords = data?.topKeywords ?? [];
  const highestScoring = data?.highestScoringIdeas ?? [];
  const topCategories = data?.topCategories ?? [];

  const maxKeyCount = topKeywords[0]?.count ?? 1;
  const maxScore = highestScoring[0]?.score ?? 100;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="p-6 border-b border-border bg-card/50">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded bg-secondary" />
            <Skeleton className="h-8 w-40 bg-secondary" />
          </div>
        </div>
        <div className="p-8 max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64 bg-secondary/50 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Analytics</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Content Insights</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full flex flex-col gap-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Generated", value: data?.totalGenerated ?? 0, icon: Zap, color: "text-primary" },
            { label: "Keywords Tracked", value: topKeywords.length, icon: Hash, color: "text-blue-400" },
            { label: "Ideas Analyzed", value: highestScoring.length, icon: Trophy, color: "text-yellow-400" },
            { label: "Categories Found", value: topCategories.length, icon: Tag, color: "text-purple-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="bg-card/50 border-border">
              <CardContent className="p-4">
                <Icon className={`w-5 h-5 mb-2 ${color}`} />
                <div className="text-2xl font-display font-bold text-white">{value}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Keywords */}
          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Hash className="w-4 h-4 text-primary" /> Most Common Keywords
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topKeywords.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Generate content to see keywords.</p>
              ) : (
                topKeywords.map(({ keyword, count }) => (
                  <motion.div
                    key={keyword}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                  >
                    <span className="text-sm font-mono text-white/80 w-28 truncate">{keyword}</span>
                    <CountBar count={count} max={maxKeyCount} />
                    <span className="text-xs text-muted-foreground w-6 text-right">{count}</span>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Top Categories */}
          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Tag className="w-4 h-4 text-purple-400" /> Top Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topCategories.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No category data yet.</p>
              ) : (
                topCategories.map(({ category, count }) => (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between gap-3"
                  >
                    <Badge variant="outline" className={`text-xs ${CATEGORY_COLORS[category] ?? "bg-secondary text-muted-foreground border-border"}`}>
                      {category}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{count}×</span>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Highest Scoring Ideas */}
        <Card className="bg-card/50 border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-sans text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" /> Highest Scoring Ideas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {highestScoring.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <Trophy className="w-8 h-8 mx-auto opacity-20 mb-3" />
                <p className="text-sm">No ideas scored yet. Generate some content first.</p>
              </div>
            ) : (
              highestScoring.map(({ idea, score }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-4"
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? "bg-primary text-primary-foreground shadow-[0_0_8px_hsl(152_100%_50%_/_0.4)]" : "bg-secondary text-muted-foreground"}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <p className="text-sm text-white/90 leading-relaxed">{idea}</p>
                    <div className="flex items-center gap-2">
                      <ScoreBar score={score} max={maxScore} />
                      <span className={`text-xs font-bold w-12 text-right ${score >= 80 ? "text-primary" : score >= 60 ? "text-yellow-400" : "text-muted-foreground"}`}>
                        {score}/100
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
