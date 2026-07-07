import { Link } from "react-router-dom";
import { ArrowRight, AlertCircle, Zap, FileText, ExternalLink } from "lucide-react";
import { Card, PageHeader } from "../components/Card";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { useClient } from "../context/ClientContext";
import { useData } from "../hooks/useData";
import type { ApiTask, ApiReport } from "../types";

export function Dashboard() {
  const { client, loading: clientLoading } = useClient();
  const { data: tasks } = useData<ApiTask[]>("/api/tasks");
  const { data: reports } = useData<ApiReport[]>("/api/reports");

  const latestReport = reports?.[0] ?? null;
  const urgentClientTasks = (tasks ?? []).filter(
    (t) => t.taskType === "Client" && t.status !== "Completed"
  );

  if (clientLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-white/[0.06] rounded animate-pulse" />
        <div className="h-4 w-48 bg-white/[0.06] rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl surface animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="py-20 text-center">
        <p className="text-zinc-400 text-sm">Could not load your profile. Please refresh or contact Vellum Labs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={"Welcome back, " + client.name}
        subtitle={new Date().toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        }) + " — here is your project overview."}
      />

      {/* Status + services */}
      <div className="flex flex-wrap gap-2 items-center">
        <StatusBadge status={client.status} />
        {client.services.map((s) => (
          <span
            key={s}
            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-violet-500/10 text-violet-300 border border-violet-500/20"
          >
            {s}
          </span>
        ))}
      </div>

      {/* Latest report */}
      {latestReport && (
        <Card>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-zinc-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Latest Report</p>
                <p className="text-sm font-medium text-zinc-200">{latestReport.title}</p>
                {latestReport.date && (
                  <p className="text-xs text-zinc-500 mt-0.5">{formatDate(latestReport.date)}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 ml-4 shrink-0">
              {latestReport.url && (
                <a
                  href={latestReport.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 px-3 py-1.5 rounded-lg border border-violet-500/20 hover:bg-violet-500/10 transition-all"
                >
                  <ExternalLink className="w-3 h-3" /> Open
                </a>
              )}
              <Link
                to="/reports"
                className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors"
              >
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Urgent client tasks */}
      {urgentClientTasks.length > 0 && (
        <Card>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Action Required</h2>
              <p className="text-xs text-zinc-500 mt-0.5">These tasks need your attention</p>
            </div>
            <Link
              to="/tasks"
              className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors ml-4 shrink-0"
            >
              All tasks <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {urgentClientTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-amber-400/5 border border-amber-400/15"
              >
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-zinc-200">{task.name}</p>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{task.description}</p>
                  {task.dueDate && (
                    <p className="text-xs text-zinc-500 mt-1">Due: {formatDate(task.dueDate)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <QuickLink
          to="/tasks"
          icon={Zap}
          label="View All Tasks"
          count={(tasks ?? []).filter((t) => t.status !== "Completed").length}
        />
        <QuickLink to="/reports" icon={ArrowRight} label="All Reports" />
        <QuickLink to="/request" icon={ArrowRight} label="Request Update" highlight />
      </div>
    </div>
  );
}

function QuickLink({
  to, icon: Icon, label, count, highlight,
}: {
  to: string; icon: React.ElementType; label: string; count?: number; highlight?: boolean;
}) {
  return (
    <Link
      to={to}
      className={
        "flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all " +
        (highlight
          ? "border border-violet-500/30 bg-gradient-to-b from-violet-500/[0.14] to-violet-500/[0.06] text-violet-200 hover:border-violet-400/50 shadow-[inset_0_1px_0_0_rgba(196,181,253,0.12)]"
          : "surface surface-hover text-zinc-300 hover:text-zinc-100")
      }
    >
      <span>{label}</span>
      <div className="flex items-center gap-2">
        {count !== undefined && (
          <span className="text-xs bg-white/[0.08] text-zinc-200 px-2 py-0.5 rounded-full tabular-nums ring-1 ring-inset ring-white/[0.08]">{count}</span>
        )}
        <Icon className="w-4 h-4 opacity-50" />
      </div>
    </Link>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}
