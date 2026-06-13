import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListScheduleItems, useDeleteScheduleItem, useUpdateScheduleItem,
  getListScheduleItemsQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, CalendarCheck, Trash2, Download, Check, X,
  Globe, Edit3, Clock, CheckCircle2, FileDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "wouter";

const PLATFORM_LABELS: Record<string, { label: string; emoji: string }> = {
  tiktok:           { label: "TikTok",           emoji: "🎵" },
  youtube_shorts:   { label: "YouTube Shorts",   emoji: "▶️" },
  instagram_reels:  { label: "Instagram Reels",  emoji: "📸" },
  twitter:          { label: "Twitter / X",      emoji: "𝕏"  },
};

const STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/30",
  draft:     "bg-secondary text-muted-foreground border-border",
  published: "bg-green-500/10 text-green-400 border-green-500/30",
};

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function Schedule() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editPlatform, setEditPlatform] = useState("");

  const { data: items = [], isLoading } = useListScheduleItems();
  const deleteMutation = useDeleteScheduleItem();
  const updateMutation = useUpdateScheduleItem();

  const handleDelete = (id: string) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListScheduleItemsQueryKey() });
        toast({ title: "Removed from schedule" });
      },
    });
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setEditDate(item.scheduledAt.slice(0, 16));
    setEditPlatform(item.platform);
  };

  const saveEdit = (id: string) => {
    updateMutation.mutate(
      { id, data: { scheduledAt: new Date(editDate).toISOString(), platform: editPlatform as any } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListScheduleItemsQueryKey() });
          setEditingId(null);
          toast({ title: "Schedule updated" });
        },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      }
    );
  };

  const markPublished = (id: string) => {
    updateMutation.mutate(
      { id, data: { status: "published" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListScheduleItemsQueryKey() });
          toast({ title: "Marked as published ✓" });
        },
      }
    );
  };

  const exportIcs = () => {
    window.open("/api/export/schedule.ics", "_blank");
  };

  const exportCsv = () => {
    window.open("/api/export/schedule.csv", "_blank");
  };

  const exportJson = () => {
    downloadFile(JSON.stringify(items, null, 2), "viralpitch-schedule.json", "application/json");
  };

  const groupedByDate = (items as any[]).reduce<Record<string, any[]>>((acc, item) => {
    const date = new Date(item.scheduledAt).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    if (!acc[date]) acc[date] = [];
    acc[date]!.push(item);
    return acc;
  }, {});

  const scheduledCount = (items as any[]).filter((i) => i.status === "scheduled").length;
  const publishedCount = (items as any[]).filter((i) => i.status === "published").length;
  const draftCount = (items as any[]).filter((i) => i.status === "draft").length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Schedule</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Content Publishing Queue</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={exportIcs}>
              <CalendarCheck className="w-3.5 h-3.5 mr-1.5" /> Export .ics
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <FileDown className="w-3.5 h-3.5 mr-1.5" /> Export .csv
            </Button>
            <Button variant="outline" size="sm" onClick={exportJson}>
              <Download className="w-3.5 h-3.5 mr-1.5" /> Export .json
            </Button>
            <Button variant="outline" onClick={() => setLocation("/")} size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-6 space-y-6">
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Scheduled", count: scheduledCount, color: "text-primary",    border: "border-primary/20" },
            { label: "Published", count: publishedCount, color: "text-green-400",  border: "border-green-500/20" },
            { label: "Draft",     count: draftCount,     color: "text-muted-foreground", border: "border-border" },
          ].map(({ label, count, color, border }) => (
            <Card key={label} className={`bg-card/40 border ${border}`}>
              <CardContent className="p-4 text-center">
                <p className={`text-3xl font-display ${color}`}>{count}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How to add items */}
        {(items as any[]).length === 0 && (
          <Card className="bg-card/30 border-border/50">
            <CardContent className="p-5 text-center space-y-3">
              <CalendarCheck className="w-8 h-8 mx-auto text-muted-foreground opacity-30" />
              <p className="text-sm font-medium text-white">Nothing scheduled yet</p>
              <p className="text-xs text-muted-foreground">Generate a content pack and click "Add to Schedule" to queue posts with a date and platform.</p>
              <Link href="/">
                <Button variant="outline" size="sm">Go to Generator</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Grouped timeline */}
        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-card/30 animate-pulse" />)}</div>
        ) : (
          <ScrollArea className="h-[580px]">
            <div className="space-y-6 pr-2">
              {Object.entries(groupedByDate).map(([date, dayItems]) => (
                <div key={date} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-border/50" />
                    <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold px-2 py-1 bg-background/50 rounded-full border border-border/50">{date}</span>
                    <div className="h-px flex-1 bg-border/50" />
                  </div>
                  <AnimatePresence>
                    {dayItems.map((item: any) => {
                      const platform = PLATFORM_LABELS[item.platform] ?? { label: item.platform, emoji: "📱" };
                      const isEditing = editingId === item.id;
                      const time = new Date(item.scheduledAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

                      return (
                        <motion.div key={item.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}>
                          <Card className={`border transition-colors ${item.status === "published" ? "border-green-500/20 bg-green-500/5" : "bg-card/50 border-border"}`}>
                            <CardContent className="p-4 space-y-3">
                              {/* Top row */}
                              <div className="flex items-start justify-between gap-3 flex-wrap">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <span className="text-xs text-muted-foreground font-mono">{time}</span>
                                    <span className="text-xs">{platform.emoji} {platform.label}</span>
                                    <Badge className={`text-xs border ${STATUS_STYLES[item.status] ?? ""}`}>{item.status}</Badge>
                                    {item.viralScore > 0 && (
                                      <Badge variant="secondary" className="text-xs">⚡ {item.viralScore}/100</Badge>
                                    )}
                                  </div>
                                  <p className="font-semibold text-white text-sm line-clamp-2">{item.title}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5 italic line-clamp-1">"{item.hook}"</p>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                  {item.status !== "published" && (
                                    <>
                                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-primary" onClick={() => startEdit(item)} title="Edit">
                                        <Edit3 className="w-3 h-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-green-400" onClick={() => markPublished(item.id)} title="Mark published">
                                        <CheckCircle2 className="w-3 h-3" />
                                      </Button>
                                    </>
                                  )}
                                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(item.id)} title="Delete">
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>

                              {/* Hashtags */}
                              {item.hashtags?.length > 0 && (
                                <p className="text-xs text-muted-foreground/70 line-clamp-1">{(item.hashtags as string[]).slice(0, 6).join(" ")}</p>
                              )}

                              {/* Edit row */}
                              {isEditing && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex gap-2 flex-wrap pt-2 border-t border-border/50">
                                  <input
                                    type="datetime-local"
                                    value={editDate}
                                    onChange={(e) => setEditDate(e.target.value)}
                                    className="flex-1 min-w-[180px] text-xs bg-background border border-border rounded-md px-2 py-1.5 text-foreground"
                                  />
                                  <select
                                    value={editPlatform}
                                    onChange={(e) => setEditPlatform(e.target.value)}
                                    className="text-xs bg-background border border-border rounded-md px-2 py-1.5 text-foreground"
                                  >
                                    {Object.entries(PLATFORM_LABELS).map(([val, { label }]) => (
                                      <option key={val} value={val}>{label}</option>
                                    ))}
                                  </select>
                                  <Button size="sm" className="h-7 text-xs" onClick={() => saveEdit(item.id)} disabled={updateMutation.isPending}>
                                    <Check className="w-3 h-3 mr-1" /> Save
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditingId(null)}>
                                    <X className="w-3 h-3" />
                                  </Button>
                                </motion.div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </main>
    </div>
  );
}
