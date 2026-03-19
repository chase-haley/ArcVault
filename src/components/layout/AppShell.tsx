import type { ReactNode } from "react";

type AppShellProps = {
  header: ReactNode;
  alert?: ReactNode;
  children: ReactNode;
};

export function AppShell({ header, alert, children }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px] flex-col px-4 py-5 lg:px-8 lg:py-7">
        {header}
        {alert ? <div className="mb-5">{alert}</div> : null}
        <main className="grid flex-1 gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(330px,0.8fr)_minmax(0,1.15fr)]">
          {children}
        </main>
        <footer className="mt-5 flex flex-col gap-2 border-t border-white/6 px-1 pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Local demo only. The browser posts directly to an n8n webhook on `localhost:5678`.</span>
          <span>No backend, auth, or persistence.</span>
        </footer>
      </div>
    </div>
  );
}
