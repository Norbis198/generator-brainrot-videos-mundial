import { useLocation } from "wouter";
import { ArrowLeft, Wand2, Video, CalendarPlus, Download, Lightbulb, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

const STEPS = [
  {
    icon: Lightbulb,
    color: "bg-primary/10 text-primary border-primary/20",
    iconBg: "bg-primary",
    num: "01",
    title: "Generate Ideas",
    subtitle: "Start with a football moment",
    body: "Type any football scenario into the generator on the home page — a crazy goal, a World Cup moment, a fan invasion, anything. Click \"Generate Viral Pack\" and ViralPitch will return a full content pack: hook, title, hashtags, viral score, and 3 ready-to-use video prompts (Cinematic, Viral Brainrot, Hyper-Realistic).",
    tips: [
      "Use the Inspiration pills for quick ideas",
      "Try the Idea Factory (/ideas) to generate 50 football concepts at once",
      "More specific = higher viral score (\"Messi penalty miss\" beats \"football moment\")",
    ],
    cta: { label: "Open Generator", href: "/" },
  },
  {
    icon: Video,
    color: "bg-purple-500/10 text-purple-300 border-purple-500/20",
    iconBg: "bg-purple-600",
    num: "02",
    title: "Queue for Video",
    subtitle: "Send a prompt to an AI video platform",
    body: "After generating a pack, each prompt variant has a \"Queue\" button. Click it, pick your target platform (Runway Gen-3, Kling AI, OpenAI Sora, or Luma Dream), then click \"Queue\". The job appears in the Video Queue page (/video) and simulates progress as it readies. When status turns green (Ready), copy the prompt and paste it directly into your chosen video AI platform.",
    tips: [
      "Each platform is optimised for different styles — Runway for cinematic, Kling for hyper-realistic",
      "One variant per queue — select the style that fits the platform",
      "Jobs auto-refresh every few seconds; terminal jobs stop polling",
    ],
    cta: { label: "Open Video Queue", href: "/video" },
  },
  {
    icon: CalendarPlus,
    color: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    iconBg: "bg-blue-600",
    num: "03",
    title: "Schedule Content",
    subtitle: "Plan your posts across platforms",
    body: "Click \"Schedule\" next to the Export buttons on any generated pack. Choose a date/time and target platform (TikTok, YouTube Shorts, Instagram Reels, Twitter/X), then confirm. The item appears in the Schedule page (/schedule) in a chronological timeline. You can edit the date, mark posts as published, or delete them. Use the export buttons to sync with external tools.",
    tips: [
      "You can only schedule future dates — past dates are blocked",
      "Mark items \"Published\" once they go live to keep the queue tidy",
      "Use Edit (pencil icon) to reschedule or switch platform",
    ],
    cta: { label: "Open Schedule", href: "/schedule" },
  },
  {
    icon: Download,
    color: "bg-orange-500/10 text-orange-300 border-orange-500/20",
    iconBg: "bg-orange-600",
    num: "04",
    title: "Export Everything",
    subtitle: "Get your content out in any format",
    body: "Every generated pack can be exported as JSON (full structured data), TXT (plain text for copy-paste), or MD (Markdown for Notion/Obsidian). The full schedule can be exported as .ics (iCal — imports into Google Calendar, Outlook, Apple Calendar) or .csv (spreadsheet — imports into Buffer, Hootsuite, or any social scheduler).",
    tips: [
      "JSON export includes all prompt variants — useful for archiving or re-importing",
      ".ics opens directly in Google Calendar: File → Import",
      ".csv columns: id, title, hook, scheduledAt, platform, status, viralScore, hashtags",
    ],
    cta: { label: "Go to Generator", href: "/" },
  },
];

export default function Help() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <header className="p-6 border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display leading-none text-white tracking-wider">How to Use ViralPitch</h1>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mt-1">4-step guide: Idea → Prompt → Video → Schedule → Export</p>
          </div>
          <Button variant="outline" onClick={() => setLocation("/")} size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-6 pb-16">
        {/* Quick flow overview */}
        <Card className="bg-card/30 border-border/50">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-4">The full flow</p>
            <div className="flex items-center gap-2 flex-wrap text-sm">
              {["Generate idea", "Get viral pack", "Queue video prompt", "Schedule post", "Export & publish"].map((step, i, arr) => (
                <span key={step} className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-card border border-border text-white font-medium text-xs">{step}</span>
                  {i < arr.length - 1 && <ChevronRight className="w-4 h-4 text-muted-foreground/50 shrink-0" />}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Step cards */}
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.num} className={`border ${step.color} bg-card/40`}>
              <CardContent className="p-6 space-y-4">
                {/* Step header */}
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg ${step.iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground font-mono font-semibold uppercase tracking-widest">Step {step.num}</span>
                    </div>
                    <h2 className="text-xl font-display text-white tracking-wide leading-tight">{step.title}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">{step.subtitle}</p>
                  </div>
                </div>

                {/* Body */}
                <p className="text-sm text-white/80 leading-relaxed">{step.body}</p>

                {/* Tips */}
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Tips</p>
                  {step.tips.map((tip) => (
                    <div key={tip} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="text-primary mt-0.5 shrink-0">→</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="pt-1">
                  <Link href={step.cta.href}>
                    <Button variant="outline" size="sm" className="text-xs">
                      {step.cta.label} <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Quick reference */}
        <Card className="bg-card/30 border-border/50">
          <CardContent className="p-5 space-y-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Quick reference — all pages</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { path: "/", label: "Generator", desc: "Generate viral packs from any football idea" },
                { path: "/ideas", label: "Idea Factory", desc: "Generate 50 ideas for any topic at once" },
                { path: "/video", label: "Video Queue", desc: "Track AI video generation jobs" },
                { path: "/schedule", label: "Schedule", desc: "Manage and export your posting calendar" },
                { path: "/calendar", label: "Calendar", desc: "7- or 30-day content calendar planner" },
                { path: "/projects", label: "Projects", desc: "Save and revisit batch-generated packs" },
                { path: "/analytics", label: "Analytics", desc: "Top keywords, categories, and viral scores" },
              ].map(({ path, label, desc }) => (
                <Link key={path} href={path}>
                  <div className="flex items-start gap-2 p-2 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer">
                    <span className="text-primary font-mono font-semibold shrink-0 w-20">{path === "/" ? "/" : path}</span>
                    <div>
                      <span className="text-white font-medium">{label}</span>
                      <span className="text-muted-foreground ml-1.5">— {desc}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
