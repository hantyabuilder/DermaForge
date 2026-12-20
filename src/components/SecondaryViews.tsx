import { useMemo, useState } from 'react';
import { Search, Trash2, ArrowUpRight, FolderOpen } from 'lucide-react';
import { REFERENCE_INGREDIENTS } from '../lib/agentsMeta';
import type { SavedSession } from '../types';

export function IngredientCatalogView() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(REFERENCE_INGREDIENTS.map((i) => i.category)));
    return ['Semua', ...uniq];
  }, []);

  const filtered = useMemo(() => {
    return REFERENCE_INGREDIENTS.filter((item) => {
      const matchCat =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.inci.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [query, selectedCategory]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-8 lg:py-10 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-medium tracking-tight text-ink">
          Katalog Bahan Aktif Referensi
        </h1>
        <p className="text-sm text-ink-secondary max-w-[65ch]">
          Acuan cepat rentang penggunaan umum dan pH stabil untuk bahan aktif populer di formulasi skincare Indonesia.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari bahan atau INCI..."
            className="w-full rounded-lg border border-line-strong bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-surface-muted p-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-muted/75 text-xs text-ink-secondary">
              <th className="px-4 py-3 font-semibold">Bahan Aktif</th>
              <th className="px-4 py-3 font-semibold">Kategori</th>
              <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                Rentang Umum
              </th>
              <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                pH Ideal
              </th>
              <th className="px-4 py-3 font-semibold">Catatan Formulasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((item) => (
              <tr
                key={item.name}
                className="hover:bg-surface-muted/35 transition-colors"
              >
                <td className="px-4 py-3.5">
                  <div className="font-medium text-ink">{item.name}</div>
                  <div className="text-xs italic text-ink-muted">{item.inci}</div>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-secondary whitespace-nowrap">
                  {item.category}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-sage tabular-nums whitespace-nowrap">
                  {item.typicalRange}
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs text-ink tabular-nums whitespace-nowrap">
                  {item.idealPh}
                </td>
                <td className="px-4 py-3.5 text-xs leading-relaxed text-ink-secondary max-w-md">
                  {item.notes}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-ink-muted"
                >
                  Tidak ada bahan yang cocok dengan pencarian Anda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

interface HistoryViewProps {
  sessions: SavedSession[];
  onOpenSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
  onGoToStudio: () => void;
}

export function HistoryView({
  sessions,
  onOpenSession,
  onDeleteSession,
  onGoToStudio,
}: HistoryViewProps) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8 lg:py-10 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-medium tracking-tight text-ink">
          Riwayat Konsep R&amp;D
        </h1>
        <p className="text-sm text-ink-secondary">
          Konsep produk yang selesai dijalankan tersimpan otomatis di browser ini agar mudah dibuka atau dibandingkan kembali.
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-12 text-center space-y-4">
          <FolderOpen
            className="mx-auto h-8 w-8 text-ink-muted/60"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink">
              Belum ada riwayat proyek
            </h2>
            <p className="text-sm text-ink-muted">
              Jalankan tim R&amp;D multi-agent di halaman Studio untuk menyimpan konsep pertama Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-hover"
          >
            Kembali ke Studio
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line rounded-xl border border-line bg-surface">
          {sessions.map((s) => {
            const doneCount = Object.values(s.outputs).filter(Boolean).length;
            return (
              <div
                key={s.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span>{s.brief.productType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{s.brief.priceTier}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{doneCount}/5 agen selesai</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {new Date(s.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-ink truncate">
                    {s.title}
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    Masalah kulit: {s.brief.skinConcern}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSession(s)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-sage hover:bg-sage-soft hover:text-sage whitespace-nowrap"
                  >
                    Buka Konsep
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    aria-label={`Hapus ${s.title}`}
                    className="inline-flex items-center justify-center rounded-lg border border-line p-1.5 text-ink-muted transition-colors hover:border-[#E5C5C5] hover:bg-[#FDF5F5] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
