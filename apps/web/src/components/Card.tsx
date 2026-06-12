import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({ children, className = "", hoverable = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card transition-all duration-300 ${
        hoverable ? "hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  eyebrow,
  action
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-widest text-secondary mb-1">
            {eyebrow}
          </p>
        )}
        <h3 className="text-base font-extrabold text-ink">{title}</h3>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
