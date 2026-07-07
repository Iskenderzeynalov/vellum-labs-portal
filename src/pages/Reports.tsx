import { ExternalLink, FileText, Calendar } from "lucide-react";
import { PageHeader } from "../components/Card";
import { useData } from "../hooks/useData";
import type { ApiReport } from "../types";

export function Reports() {
  const { data: reports, loading, error } = useData<ApiReport[]>("/api/reports");

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Your performance reports and monthly updates." />

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl surface animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4">
          <p className="text-sm text-red-400">Failed to load reports: {error}</p>
        </div>
      )}

      {!loading && !error && (!reports || reports.length === 0) && (
        <div className="py-12 text-center text-zinc-500 text-sm">
          No reports yet. Your first report will appear here once Vellum Labs publishes it.
        </div>
      )}

      {!loading && !error && reports && reports.length > 0 && (
        <div className="space-y-3">
          {reports.map((report, idx) => (
            <ReportRow key={report.id} report={report} isLatest={idx === 0} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReportRow({ report, isLatest }: { report: ApiReport; isLatest: boolean }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl surface surface-hover">
      {/* Icon */}
      <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
        <FileText className="w-4 h-4 text-zinc-400" />
      </div>

      {/* Title + date */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-zinc-200 truncate">{report.title}</p>
          {isLatest && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-500/10 text-violet-400 border border-violet-500/20 shrink-0">
              Latest
            </span>
          )}
        </div>
        {report.date && (
          <div className="flex items-center gap-1 mt-0.5">
            <Calendar className="w-3 h-3 text-zinc-600" />
            <p className="text-xs text-zinc-500">{formatDate(report.date)}</p>
          </div>
        )}
      </div>

      {/* View link */}
      {report.url ? (
        <a
          href={report.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 px-3 py-1.5 rounded-lg border border-violet-500/20 hover:bg-violet-500/10 transition-all shrink-0"
        >
          View <ExternalLink className="w-3 h-3" />
        </a>
      ) : (
        <span className="text-xs text-zinc-600 shrink-0">No link yet</span>
      )}
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
}
