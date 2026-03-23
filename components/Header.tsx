'use client';

type HeaderProps = {
  lastUpdated: string;
  search: string;
  onSearchChange: (value: string) => void;
  theme: 'cyan' | 'amber';
  onThemeToggle: () => void;
};

export default function Header({ lastUpdated, search, onSearchChange, theme, onThemeToggle }: HeaderProps) {
  return (
    <header className="hud-panel px-5 py-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="hud-title mb-1 text-[11px] font-semibold">Mission Control</p>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Market Heatmap</h1>
          <p className="text-sm text-textMuted/90">
            Last updated:{' '}
            <span className="text-slate-200">
              {new Date(lastUpdated).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </span>
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-end">
          <label className="block w-full md:min-w-72">
            <span className="mb-1 block text-xs uppercase tracking-[0.12em] text-textMuted">Search stocks</span>
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Type symbol or company"
              className="w-full rounded-lg border border-[var(--border)] bg-[#081326]/85 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <button
            onClick={onThemeToggle}
            className="rounded-lg border border-[var(--border)] bg-[#081326]/85 px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)] transition hover:bg-[var(--accent-soft)]"
          >
            Theme: {theme === 'cyan' ? 'Cyan' : 'Amber'}
          </button>
        </div>
      </div>
    </header>
  );
}
