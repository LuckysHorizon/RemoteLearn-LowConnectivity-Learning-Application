interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-ink-100 flex items-center justify-center mb-6">
        <svg viewBox="0 0 24 24" width={28} height={28} className="text-ink-300" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M9 21V9" />
        </svg>
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight mb-2">
        {title}
      </h1>
      <p className="text-sm text-ink-400 max-w-md">
        {description}
      </p>
      <div className="mt-6 label-mono text-ink-300 text-[9px]">
        Coming in Phase 2
      </div>
    </div>
  );
}
