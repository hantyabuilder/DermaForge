import { Plus } from 'lucide-react';

export type StudioView = 'studio' | 'chat' | 'ingredients' | 'history';

interface StudioHeaderProps {
  activeView: StudioView;
  onChangeView: (view: StudioView) => void;
  onNewBrief: () => void;
  historyCount: number;
  chatCount: number;
}

export function StudioHeader({
  activeView,
  onChangeView,
  onNewBrief,
  historyCount,
  chatCount,
}: StudioHeaderProps) {
  const navItems: Array<{ id: StudioView; label: string }> = [
    { id: 'studio', label: 'Studio' },
    {
      id: 'chat',
      label: chatCount > 0 ? `Diskusi Agen (${chatCount})` : 'Diskusi Agen',
    },
    { id: 'ingredients', label: 'Katalog Bahan' },
    {
      id: 'history',
      label: historyCount > 0 ? `Riwayat (${historyCount})` : 'Riwayat',
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-8 px-5 lg:px-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('studio')}
          className="font-display text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 hover:text-sage transition-colors"
        >
          DermaForge
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-ink'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-sage"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary header action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewBrief}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-sage hover:bg-sage-soft hover:text-sage whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Brief Baru
          </button>
        </div>
      </div>
    </header>
  );
}
