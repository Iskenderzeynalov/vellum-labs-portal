import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div className={clsx("surface rounded-2xl p-5 sm:p-6", className)}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h2 className="text-base font-semibold text-zinc-100 tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="ml-4 shrink-0">{action}</div>}
    </div>
  );
}

export function Divider() {
  return <hr className="border-white/[0.06] my-4" />;
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="surface rounded-2xl py-14 text-center">
      <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
        <span className="text-zinc-500 text-lg leading-none">·</span>
      </div>
      <p className="text-zinc-500 text-sm">{message}</p>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl sm:text-4xl text-zinc-50 tracking-tight">
        {title}
      </h1>
      {subtitle && <p className="text-zinc-400 text-sm mt-2">{subtitle}</p>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-2xl p-5",
        accent
          ? "border border-violet-500/25 bg-gradient-to-b from-violet-500/[0.12] to-violet-500/[0.04] shadow-[inset_0_1px_0_0_rgba(196,181,253,0.12)]"
          : "surface"
      )}
    >
      <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-[0.14em] mb-2">
        {label}
      </p>
      <p
        className={clsx(
          "text-3xl font-semibold tracking-tight tabular-nums",
          accent ? "text-violet-300" : "text-zinc-50"
        )}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-zinc-500 mt-1.5">{sub}</p>}
    </div>
  );
}
