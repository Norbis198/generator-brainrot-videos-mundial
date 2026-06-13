import { useState } from "react";
import {
  useGetProjects,
  useGetProject,
  useDeleteProject,
  useGenerateProject,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FolderOpen, ArrowLeft, Trash2, Download, Eye, Loader2,
  PackagePlus, Trophy, Copy, Check, ChevronDown, ChevronUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function ProjectDetail({ id, onExportJSON, onExportMD }: { id: string; onExportJSON: (p: any) => void; onExportMD: (p: any) => void }) {
  const { data: project, isLoading } = useGetProject(id);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 w-full bg-secondary/50 rounded-xl" />)}
      </div>
    );
  }

  if (!project) return null;

  const proj = project as any;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-display text-white">{proj.name}</h2>
          <p className="text-sm text-muted-foreground">"{proj.input}" · {proj.packCount} packs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onExportJSON(proj)}>
            <Download className="w-3 h-3 mr-1" /> JSON
          </Button>
          <Button variant="outline" size="sm" onClick={() => onExportMD(proj)}>
            <Download className="w-3 h-3 mr-1" /> Markdown
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Trophy className="w-4 h-4 text-primary" />
        <span className="text-sm text-muted-foreground">Sorted by viral score</span>
      </div>
      <ScrollArea className="h-[600px] rounded-xl border border-border/50 bg-background/30 p-4">
        <div className="space-y-3 pr-2">
          {(proj.packs ?? []).map((pack: any, i: number) => (
            <PackCard key={i} pack={pack} index={i} />
          ))}
        </div>
      </ScrollArea>
    </motion.div>
  );
}

function PackCard({ pack, index }: { pack: any; index: number }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const isTop = index === 0;

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className={`border-border bg-card/50 overflow-hidden ${isTop ? "border-primary/40 shadow-[0_0_12px_hsl(152_100%_50%_/_0.12)]" : ""}`}>
      <div className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setOpen(!open)}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isTop ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {index + 1}
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">{pack.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">"{pack.hook}"</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge className={pack.viralScore >= 80 ? "bg-primary/20 text-primary border-primary/30" : "bg-yellow-500/20 text-yellow-500 border-yellow-500/30"}>
              {pack.viralScore}/100
            </Badge>
            {open ? <ChevronUp className="w-3 h-3 text-muted-foreground" /> : <ChevronDown className="w-3 h-3 text-muted-foreground" />}
          </div>
        </div>
      </div>
      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-border/50 space-y-3 mt-1">
          <div className="flex flex-wrap gap-1 pt-2">
            {pack.hashtags.slice(0, 8).map((t: string, i: number) => (
              <span key={i} className="text-xs bg-secondary/50 text-blue-400 font-mono px-2 py-0.5 rounded">{t}</span>
            ))}
          </div>
          {pack.promptVariants.map((v: any) => (
            <div key={v.type} className="bg-background/60 rounded-lg p-3 border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{v.label}</span>
                <Button variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => copy(v.prompt)}>
                  {copied ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
              <p className="text-xs font-mono text-white/70 line-clamp-3">{v.prompt}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function Projects() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newInput, setNewInput] = useState("");
  const [newCount, setNewCount] = useState(50);

  const { data: projects = [], isLoading } = useGetProjects();
  const deleteMutation = useDeleteProject();
  const generateMutation = useGenerateProject();

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        if (selectedId === id) setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["getProjects"] });
        toast({ title: "Project deleted" });
      },
      onError: () => toast({ title: "Delete failed", variant: "destructive" }),
    });
  };

  const handleCreate = () => {
    if (!newName.trim() || !newInput.trim()) {
      toast({ title: "Name and idea required", variant: "destructive" });
      return;
    }
    generateMutation.mutate({ data: { name: newName, input: newInput, count: newCount } }, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["getProjects"] });
        setSelectedId(data.id);
        setShowCreate(false);
        setNewName(""); setNewInput("");
        toast({ title: `Project "${data.name}" ready!`, description: `${data.packCount} packs generated.` });
      },
      onError: () => toast({ title: "Generation failed", variant: "destructive" }),
    });
  };

  const exportProject = (proj: any) => {
    downloadFile(JSON.stringify(proj, null, 2), `project-${proj.name.replace(/\s+/g, "-")}.json`, "application/json");
  };

  const exportProjectMD = (proj: any) => {
    const lines = [`# Project: ${proj.name}`, `> Input: ${proj.input}`, `> Created: ${new Date(proj.createdAt).toLocaleDateString()}`, ""];
    (proj.packs ?? []).forEach((p: any, i: number) => {
      lines.push(`## Pack ${i + 1} — Score: ${p.viralScore}/100`);
      lines.push(`**Title:** ${p.title}`);
      lines.push(`**Hook:** ${p.hook}`);
      lines.push(`**Hashtags:** ${p.hashtags.join(" ")}`);
      lines.push("");
    });
    downloadFile(lines.join("\n"), `project-${proj.name.replace(/\s+/g, "-")}.md`, "text/markdown");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_20px_hsl(152_100%_50%_/_0.3)]">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-display leading-none text-white tracking-wider m-0">Projects</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Saved Content Projects</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreate(!showCreate)} size="sm" className="shadow-[0_0_10px_hsl(152_100%_50%_/_0.2)]">
              <PackagePlus className="w-4 h-4 mr-2" /> New Project
            </Button>
            <Button variant="outline" onClick={() => setLocation("/")} size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6 flex flex-col gap-6">
        {/* Create Project Panel */}
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card className="bg-card border-primary/30 shadow-[0_0_20px_hsl(152_100%_50%_/_0.1)]">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-lg font-display uppercase tracking-widest text-white">Generate New Project</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Project name (e.g. World Cup Campaign)"
                      className="bg-background border-border"
                    />
                    <Input
                      value={newInput}
                      onChange={(e) => setNewInput(e.target.value)}
                      placeholder="Football idea (e.g. Messi scores last-minute goal)"
                      className="bg-background border-border"
                    />
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Pack count:</span>
                    {[10, 20, 50, 100].map((c) => (
                      <Button
                        key={c}
                        variant={newCount === c ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewCount(c)}
                        className={newCount === c ? "bg-primary" : ""}
                      >
                        {c}
                      </Button>
                    ))}
                    <Button
                      onClick={handleCreate}
                      disabled={generateMutation.isPending || !newName.trim() || !newInput.trim()}
                      className="ml-auto shadow-[0_0_10px_hsl(152_100%_50%_/_0.2)]"
                    >
                      {generateMutation.isPending ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating {newCount} packs...</>
                      ) : (
                        <><PackagePlus className="w-4 h-4 mr-2" /> Generate {newCount} Packs</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-6 flex-col lg:flex-row flex-1">
          {/* Project List */}
          <div className="w-full lg:w-80 shrink-0 space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <FolderOpen className="w-4 h-4" /> Saved Projects ({projects.length})
            </h2>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full bg-secondary/50 rounded-xl" />)}
              </div>
            ) : projects.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground bg-card/30 rounded-xl border border-dashed border-border">
                <FolderOpen className="w-8 h-8 mx-auto opacity-20 mb-3" />
                <p className="text-sm">No projects yet.</p>
                <p className="text-xs opacity-60">Click "New Project" to generate one.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(projects as any[]).map((p) => (
                  <Card
                    key={p.id}
                    className={`cursor-pointer border transition-all ${selectedId === p.id ? "border-primary/50 bg-primary/5 shadow-[0_0_10px_hsl(152_100%_50%_/_0.1)]" : "border-border bg-card/30 hover:border-primary/30"}`}
                    onClick={() => setSelectedId(p.id === selectedId ? null : p.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-white text-sm truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{p.input}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">{p.packCount} packs</Badge>
                            <span className="text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                          onClick={(e) => handleDelete(p.id, e)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Project Detail */}
          <div className="flex-1 min-w-0">
            {!selectedId ? (
              <div className="h-full flex items-center justify-center text-muted-foreground bg-card/20 rounded-xl border border-dashed border-border min-h-[300px]">
                <div className="text-center">
                  <Eye className="w-10 h-10 mx-auto opacity-20 mb-3" />
                  <p className="text-sm">Select a project to view its packs</p>
                </div>
              </div>
            ) : (
              <ProjectDetail
                key={selectedId}
                id={selectedId}
                onExportJSON={exportProject}
                onExportMD={exportProjectMD}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
