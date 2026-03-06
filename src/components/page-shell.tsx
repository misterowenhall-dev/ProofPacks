import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  intro?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function PageShell({ title, intro, actions, children }: PageShellProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-3xl font-semibold">{title}</h2>
          {intro ? <p className="muted">{intro}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
