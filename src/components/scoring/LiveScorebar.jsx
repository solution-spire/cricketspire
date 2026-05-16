"use client";

import { cn } from "@/utils/cn";

export function LiveScorebar({
  teamName,
  score,
  overs,
  runRate,
  target,
  requiredRate,
  className,
}) {
  return (
    <div className={cn("scorebar-sticky px-4 py-3", className)}>
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted">
            {teamName || "Batting"}
          </p>
          <p className="text-2xl font-bold text-primary">{score || "0/0"}</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted">
            Overs <span className="font-semibold text-foreground">{overs ?? 0}</span>
          </p>
          <p className="text-muted">
            RR <span className="font-semibold text-foreground">{runRate ?? 0}</span>
          </p>
          {target != null && (
            <p className="text-secondary">
              Req {requiredRate ?? 0} · Tgt {target}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

