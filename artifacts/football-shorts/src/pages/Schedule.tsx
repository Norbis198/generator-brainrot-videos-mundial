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
  Edit3, CheckCircle2, FileDown, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "wouter";

const PLATFORM_LABELS: Record<string, { label: string; emoji: string }> = {
  tiktok:          { label: "TikTok",          emoji: "🎵" },
  youtube_shorts:  { label: "YouTube Shorts",  emoji: "▶️" },
  instagram_reels: { label: "Instagram Reels", emoji: "📸" },
  twitter:         { label: "Twitter / X",     emoji: "𝕏"  },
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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data: items = [], isLoading } = useListScheduleItems();
  const deleteMutation = useDeleteScheduleItem();
  const updateMutation = useUpdateScheduleItem();

  const handleDelete = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListScheduleItemsQueryKey() });
        toast({ title: "Removed from schedule" });
      },
      onError: () => toast({ title: "Failed to remove", description: "Please try again.", variant: "destructive" }),
    });
  };

  const startEdit = (item: any) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditDate(item.scheduledAt.slice(0, 16));
    setEditPlatform(item.platform);
  };

  const saveEdit = (id: string) => {
    if (!editDate) {
      toast({ title: "Date is required", variant: "destructive" });
      return;
    }
    if (new Date(editDate) <= new Date()) {
      toast({ title: "Date must be in the future", variant: "destructive" });
      return;
    }
    updateMutation.mutate(
      { id, data: { scheduledAt: new Date(editDate).toISOString(), platform: editPlatform as any } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListScheduleItemsQueryKey() });
          setEditingId(null);
          toast({ title: "Schedule updated" });
        },
        onError: () => toast({ title: "Failed to update", description: "Please try again.", variant: "destructive" }),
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
        onError: () => toast({ title: "Failed to update status", description: "Please try again.", variant: "destructive" }),
      }
    );
  };

  const exportIcs = () => {
    if ((items as any[]).length === 0) {
      toast({ title: "Nothing to export", description: "Add items to the schedule first.", variant: "destructive" });
      return;
    }
    window.open("/api/export/schedule.ics", "_blank");
  };

  const exportCsv = () => {
    if ((items as any[]).length === 0) {
      toast({ title: "Nothing to export", description: "Add items to the schedule first.", variant: "destructive" });
      return;
    }
    window.open("/api/export/schedule.csv", "_blank");
  };

  const exportJson = () => {
    if ((items as any[]).length === 0) {
      toast({ title: "Nothing to export", description: "Add items to the schedule first.", variant: "destructive" });
      return;
    }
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
  const isEmpty = (items as any[]).length === 0;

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
            <Button variant="outline" size="sm" onClick={exportIcs} disabled={isEmpty} title={isEmpty ? "Add items first" : "Export as iCal"}>
              <CalendarCheck className="w-3.5 h-3.5 mr-1.5" /> Export .ics
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={isEmpty} title={isEmpty ? "Add items first" : "Export as CSV"}>
              <FileDown className="w-3.5 h-3.5 mr-1.5" /> Export .csv
            </Button>
            <Button variant="outline" size="sm" onClick={exportJson} disabled={isEmpty} title={isEmpty ? "Add items first" : "Export as JSON"}>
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
            { label: "Scheduled", count: scheduledCount, color: "text-primary",         border: "border-primary/20" },
            { label: "Published", count: publishedCount, color: "text-green-400",        border: "border-green-500/20" },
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

        {/* Empty state */}
        {isEmpty && !isLoading && (
          <Card className="bg-card/30 border-dashed border-border">
            <CardContent className="p-8 text-center space-y-3">
              <CalendarCheck className="w-8 h-8 mx-auto text-muted-foreground opacity-30" />
              <p className="text-sm font-medium text-white">Nothing scheduled yet</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Generate a content pack and click "Schedule" next to the export buttons to queue a post with a date and platform.
              </p>
              <Link href="/">
                <Button variant="outline" size="sm" className="mt-1">Go to Generator</Button>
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
                      const isConfirmingDelete = confirmDeleteId === item.id;
                      const time = new Date(item.scheduledAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
                      const editDateIsPast = editDate && new Date(editDate) <= new Date();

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
                                <div className="flex gap-1 shrink-0 items-center">
                                  {item.status !== "published" && !isEditing && (
                                    <>
                                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-primary" onClick={() => startEdit(item)} title="Edit date/platform">
                                        <Edit3 className="w-3 h-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-green-400" onClick={() => markPublished(item.id)} title="Mark as published">
                                        <CheckCircle2 className="w-3 h-3" />
                                      </Button>
                                    </>
                                  )}

                                  {/* Delete / confirm */}
                                  {isConfirmingDelete ? (
                                    <div className="flex items-center gap-1 ml-1">
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        className="h-7 text-xs px-2"
                                        onClick={() => handleDelete(item.id)}
                                        disabled={deleteMutation.isPending}
                                      >
                                        Remove
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 text-muted-foreground"
                                        onClick={() => setConfirmDeleteId(null)}
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(item.id)} title="Remove">
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Hashtags */}
                              {item.hashtags?.length > 0 && (
                                <p className="text-xs text-muted-foreground/60 line-clamp-1">{(item.hashtags as string[]).slice(0, 6).join(" ")}</p>
                              )}

                              {/* Edit row */}
                              {isEditing && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex gap-2 flex-wrap pt-2 border-t border-border/50">
                                  <div className="flex-1 min-w-[180px] space-y-1">
                                    <input
                                      type="datetime-local"
                                      value={editDate}
                                      onChange={(e) => setEditDate(e.target.value)}
                                      className={`w-full text-xs bg-background border rounded-md px-2 py-1.5 text-foreground ${editDateIsPast ? "border-destructive" : "border-border"}`}
                                    />
                                    {editDateIsPast && (
                                      <p className="text-xs text-destructive flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" /> Must be a future date
                                      </p>
                                    )}
                                  </div>
                                  <select
                                    value={editPlatform}
                                    onChange={(e) => setEditPlatform(e.target.value)}
                                    className="text-xs bg-background border border-border rounded-md px-2 py-1.5 text-foreground"
                                  >
                                    {Object.entries(PLATFORM_LABELS).map(([val, { label }]) => (
                                      <option key={val} value={val}>{label}</option>
                                    ))}
                                  </select>
                                  <Button
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => saveEdit(item.id)}
                                    disabled={updateMutation.isPending || !!editDateIsPast}
                                  >
                                    <Check className="w-3 h-3 mr-1" /> {updateMutation.isPending ? "Saving…" : "Save"}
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
