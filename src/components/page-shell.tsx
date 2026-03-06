import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  intro?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function PageShell({ title, intro, actions, children }: PageShellProps) {
  return (
    <section className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
          {intro ? <p className="muted text-sm sm:text-base">{intro}</p> : null}
        </div>
        {actions ? <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
