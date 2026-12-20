import { Play, Square, RotateCcw } from 'lucide-react';
import type { ProductBrief, ProductType, PriceTier } from '../types';
import {
  SKIN_CONCERN_PRESETS,
  PRODUCT_TYPES,
  PRICE_TIERS,
  CONSTRAINT_OPTIONS,
  SAMPLE_BRIEFS,
} from '../lib/agentsMeta';

interface BriefSidebarProps {
  brief: ProductBrief;
  onChangeBrief: (next: ProductBrief) => void;
  onRunPipeline: () => void;
  onCancelPipeline: () => void;
  onResetBrief: () => void;
  isRunning: boolean;
  hasAnyOutput: boolean;
}

export function BriefSidebar({
  brief,
  onChangeBrief,
  onRunPipeline,
  onCancelPipeline,
  onResetBrief,
  isRunning,
  hasAnyOutput,
}: BriefSidebarProps) {
  const toggleConstraint = (label: string) => {
    const exists = brief.constraints.includes(label);
    onChangeBrief({
      ...brief,
      constraints: exists
        ? brief.constraints.filter((c) => c !== label)
        : [...brief.constraints, label],
    });
  };

  const canSubmit = brief.skinConcern.trim().length >= 3 && !isRunning;

  return (
    <aside
      aria-label="Panel brief produk"
      className="flex flex-col border-b border-line bg-surface lg:border-b-0 lg:border-r"
    >
      <div className="studio-scroll flex-1 space-y-6 p-5 lg:p-6">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Brief Produk
          </h2>
          <p className="text-xs leading-relaxed text-ink-muted">
            Tentukan masalah kulit, format sediaan, dan segmen harga untuk dianalisis 5 agen spesialis secara berurutan.
          </p>
        </div>

        {/* Sample Preset Loader */}
        <div className="space-y-2 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">
              Contoh brief cepat
            </span>
            <button
              type="button"
              onClick={onResetBrief}
              disabled={isRunning}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-ink disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            {SAMPLE_BRIEFS.map((preset) => {
              const isMatch =
                brief.skinConcern === preset.brief.skinConcern &&
                brief.productType === preset.brief.productType &&
                brief.priceTier === preset.brief.priceTier;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isRunning}
                  onClick={() => onChangeBrief(preset.brief)}
                  className={`w-full rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors disabled:opacity-50 ${
                    isMatch
                      ? 'border-sage-border bg-sage-soft text-sage'
                      : 'border-line bg-surface-muted/40 text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Masalah Kulit */}
        <div className="space-y-2.5">
          <label
            htmlFor="skin-concern-input"
            className="block text-xs font-semibold text-ink"
          >
            Target Masalah Kulit
          </label>
          <input
            id="skin-concern-input"
            type="text"
            value={brief.skinConcern}
            disabled={isRunning}
            onChange={(e) =>
              onChangeBrief({ ...brief, skinConcern: e.target.value })
            }
            placeholder="Contoh: Jerawat & Kemerahan"
            className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15 disabled:bg-surface-muted"
          />
          <div className="flex flex-wrap gap-1.5">
            {SKIN_CONCERN_PRESETS.map((preset) => {
              const active = brief.skinConcern === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isRunning}
                  onClick={() => onChangeBrief({ ...brief, skinConcern: preset })}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
                    active
                      ? 'border-sage bg-sage text-white'
                      : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        {/* Jenis Produk */}
        <div className="space-y-2">
          <label
            htmlFor="product-type-select"
            className="block text-xs font-semibold text-ink"
          >
            Jenis Produk
          </label>
          <select
            id="product-type-select"
            value={brief.productType}
            disabled={isRunning}
            onChange={(e) =>
              onChangeBrief({
                ...brief,
                productType: e.target.value as ProductType,
              })
            }
            className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15 disabled:bg-surface-muted"
          >
            {PRODUCT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Target Segmen Harga */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-ink">
            Target Segmen Harga
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
            {PRICE_TIERS.map((tier) => {
              const active = brief.priceTier === tier.value;
              return (
                <button
                  key={tier.value}
                  type="button"
                  disabled={isRunning}
                  onClick={() =>
                    onChangeBrief({
                      ...brief,
                      priceTier: tier.value as PriceTier,
                    })
                  }
                  className={`rounded-md px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
                    active
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tier.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[11px] text-ink-muted tabular-nums">
            {PRICE_TIERS.find((t) => t.value === brief.priceTier)?.rangeHint}
          </p>
        </div>

        {/* Volume & Target HPP */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="volume-input"
              className="block text-xs font-medium text-ink-secondary"
            >
              Volume (ml/g)
            </label>
            <input
              id="volume-input"
              type="number"
              min={5}
              max={500}
              value={brief.volumeMl}
              disabled={isRunning}
              onChange={(e) =>
                onChangeBrief({ ...brief, volumeMl: e.target.value })
              }
              placeholder="20"
              className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 font-mono text-sm text-ink tabular-nums focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15 disabled:bg-surface-muted"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="cogs-input"
              className="block text-xs font-medium text-ink-secondary"
            >
              Target HPP (Rp)
            </label>
            <input
              id="cogs-input"
              type="number"
              min={5000}
              step={500}
              value={brief.targetCogsIdr}
              disabled={isRunning}
              onChange={(e) =>
                onChangeBrief({ ...brief, targetCogsIdr: e.target.value })
              }
              placeholder="22000"
              className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 font-mono text-sm text-ink tabular-nums focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15 disabled:bg-surface-muted"
            />
          </div>
        </div>

        {/* Batasan Bahan */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-ink">
            Batasan / Klaim Bebas Bahan
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CONSTRAINT_OPTIONS.map((opt) => {
              const active = brief.constraints.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isRunning}
                  onClick={() => toggleConstraint(opt)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
                    active
                      ? 'border-sage bg-sage-soft text-sage'
                      : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Catatan Khusus */}
        <div className="space-y-2">
          <label
            htmlFor="special-notes-textarea"
            className="block text-xs font-semibold text-ink"
          >
            Catatan Khusus <span className="font-normal text-ink-muted">(opsional)</span>
          </label>
          <textarea
            id="special-notes-textarea"
            rows={3}
            value={brief.specialNotes}
            disabled={isRunning}
            onChange={(e) =>
              onChangeBrief({ ...brief, specialNotes: e.target.value })
            }
            placeholder="Contoh: Cepat meresap untuk iklim tropis, tekstur gel bening, hindari niacinamide dosis tinggi..."
            className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15 disabled:bg-surface-muted"
          />
        </div>
      </div>

      {/* Primary Action Footer */}
      <div className="border-t border-line bg-surface p-4 lg:px-6 lg:py-4">
        {!isRunning ? (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={onRunPipeline}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sage px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sage-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {hasAnyOutput ? 'Jalankan Ulang Tim R&D' : 'Jalankan Tim R&D Multi-Agent'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancelPipeline}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D9B8B8] bg-[#FDF2F2] px-4 py-3 text-sm font-semibold text-[#9B2C2C] transition-colors hover:bg-[#FCE8E8]"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Hentikan Proses
          </button>
        )}
      </div>
    </aside>
  );
}
