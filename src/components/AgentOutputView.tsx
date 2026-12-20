import { useState } from 'react';
import {
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  ShieldCheck,
  Ban,
  ArrowRight,
  FlaskConical,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import type {
  AgentId,
  AgentOutputs,
  AgentRunMeta,
  ChatMessage,
  ChatTarget,
  FormulationOutput,
  LaunchStrategyOutput,
  MarketResearchOutput,
  PackagingOutput,
  ProductBrief,
  RegulatoryOutput,
} from '../types';
import { AGENTS, STUDIO_IMAGES, formatIdr } from '../lib/agentsMeta';
import { MultiAgentChatbox } from './MultiAgentChatbox';

interface AgentOutputViewProps {
  activeAgent: AgentId;
  brief: ProductBrief;
  outputs: AgentOutputs;
  runMeta: Record<AgentId, AgentRunMeta>;
  isRunningAll: boolean;
  onRetryAgent: (id: AgentId) => void;
  onSelectAgent: (id: AgentId) => void;
  onStartPipeline: () => void;
  chatMessages: ChatMessage[];
  chatTarget: ChatTarget;
  onChangeChatTarget: (target: ChatTarget) => void;
  onSendChat: (text: string, targetOverride?: ChatTarget) => void;
  onClearChat: () => void;
  isChatSending: boolean;
  onOpenChatPanel: () => void;
}

function StudioImageFrame({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/9]',
}: {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface-muted">
      {!failed ? (
        <div className={`${aspectClass} w-full overflow-hidden bg-surface-muted`}>
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        </div>
      ) : (
        <div
          className={`${aspectClass} flex w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFF3EF] to-[#E2EAE4] px-6 text-center`}
        >
          <FlaskConical className="h-7 w-7 text-sage/70" aria-hidden="true" />
          <span className="text-xs font-medium text-ink-secondary">{alt}</span>
        </div>
      )}
      {caption && (
        <figcaption className="border-t border-line bg-surface px-4 py-2.5 text-xs text-ink-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function AgentHeader({
  agentId,
  meta,
  canRetry,
  isRunningAll,
  onRetry,
}: {
  agentId: AgentId;
  meta: AgentRunMeta;
  canRetry: boolean;
  isRunningAll: boolean;
  onRetry: () => void;
}) {
  const def = AGENTS.find((a) => a.id === agentId)!;
  const durationSec = meta.durationMs
    ? `${(meta.durationMs / 1000).toFixed(1)} dtk`
    : null;

  return (
    <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="font-mono font-medium tabular-nums">
            Agen 0{def.id}
          </span>
          <span aria-hidden="true">·</span>
          <span>{def.englishRole}</span>
          {durationSec && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{durationSec}</span>
            </>
          )}
        </div>
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
          {def.title}
        </h2>
      </div>

      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRunningAll || meta.status === 'running'}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-sage hover:text-sage disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Ulangi Agen Ini
        </button>
      )}
    </div>
  );
}

function MarketView({ data }: { data: MarketResearchOutput }) {
  return (
    <div className="space-y-7 animate-panel-in">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold leading-snug text-ink">
          {data.headline}
        </h3>
        <p className="text-sm leading-relaxed text-ink-secondary max-w-[70ch]">
          {data.productPositioning}
        </p>
      </div>

      <div className="rounded-xl border border-sage-border bg-sage-soft/55 p-5 space-y-1.5">
        <div className="text-xs font-semibold text-sage">
          Unique Selling Proposition (USP)
        </div>
        <p className="text-sm font-medium leading-relaxed text-ink">
          {data.usp}
        </p>
      </div>

      <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-ink-muted">
            Demografi Target
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.targetDemographics}
          </p>
        </div>
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-ink-muted">
            Insight Pasar Indonesia
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.indonesiaMarketInsight}
          </p>
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="text-sm font-semibold text-ink">
            Rekomendasi Bahan Aktif Utama (Hero Ingredients)
          </h4>
          <span className="text-xs text-ink-muted tabular-nums">
            {data.heroIngredients.length} bahan terpilih
          </span>
        </div>

        <div className="divide-y divide-line rounded-xl border border-line bg-surface">
          {data.heroIngredients.map((ing) => (
            <div
              key={ing.name}
              className="grid gap-3 p-4 md:grid-cols-[1.1fr_1.4fr]"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-ink">{ing.name}</div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                  <span className="italic">{ing.inciName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-sage tabular-nums">
                    {ing.recommendedRange}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 text-sm leading-relaxed text-ink-secondary">
                <p>{ing.clinicalBenefit}</p>
                <p className="text-xs text-ink-muted">
                  Daya tarik pasar: {ing.marketAppeal}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-5 space-y-1">
        <h4 className="text-xs font-semibold text-ink-muted">
          Catatan Kelayakan Bisnis
        </h4>
        <p className="text-sm leading-relaxed text-ink-secondary max-w-[72ch]">
          {data.businessViabilityNote}
        </p>
      </div>
    </div>
  );
}

function FormulationView({ data }: { data: FormulationOutput }) {
  return (
    <div className="space-y-7 animate-panel-in">
      {/* Specification Summary Grid */}
      <div className="grid gap-4 rounded-xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Jenis Sediaan</div>
          <div className="text-sm font-semibold text-ink">{data.dosageForm}</div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Target pH</div>
          <div className="font-mono text-base font-semibold text-sage tabular-nums">
            {data.targetPh}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Kompleksitas Produksi</div>
          <div className="text-sm font-semibold text-ink">
            {data.productionComplexity}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Estimasi HPP / Unit</div>
          <div className="font-mono text-sm font-semibold text-ink tabular-nums">
            {formatIdr(data.estimatedCogsMinIdr)} – {formatIdr(data.estimatedCogsMaxIdr)}
          </div>
        </div>
      </div>

      {/* Sensory Profile */}
      <div className="grid gap-5 border-b border-line pb-6 md:grid-cols-3">
        <div className="space-y-1">
          <h4 className="text-xs font-semibold text-ink-muted">Profil Tekstur</h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.textureProfile}
          </p>
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-semibold text-ink-muted">Profil Aroma</h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.scentProfile}
          </p>
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-semibold text-ink-muted">
            Tampilan &amp; Warna
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.appearanceColor}
          </p>
        </div>
      </div>

      {/* Formula Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">
            Tabel Kerangka Formula R&amp;D (Untuk Diskusi Maklon)
          </h3>
          <span className="text-xs text-ink-muted tabular-nums">
            {data.formulaTable.length} komponen bahan
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-surface-muted/75 text-ink-secondary">
                <th className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                  Fase
                </th>
                <th className="px-3.5 py-2.5 font-semibold">Bahan</th>
                <th className="px-3.5 py-2.5 font-semibold">INCI Name</th>
                <th className="px-3.5 py-2.5 font-semibold">Fungsi</th>
                <th className="px-3.5 py-2.5 font-semibold text-right whitespace-nowrap">
                  Rentang %
                </th>
                <th className="px-3.5 py-2.5 font-semibold">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.formulaTable.map((row, idx) => (
                <tr
                  key={`${row.ingredient}-${idx}`}
                  className="hover:bg-surface-muted/35 transition-colors"
                >
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                    {row.phase}
                  </td>
                  <td className="px-3.5 py-2.5 font-medium text-ink">
                    {row.ingredient}
                  </td>
                  <td className="px-3.5 py-2.5 italic text-ink-secondary">
                    {row.inciName}
                  </td>
                  <td className="px-3.5 py-2.5 text-ink-secondary">
                    {row.functionRole}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-medium text-sage tabular-nums whitespace-nowrap">
                    {row.percentageRange}
                  </td>
                  <td className="px-3.5 py-2.5 text-ink-muted leading-relaxed">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cost & Manufacturing Notes */}
      <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-2">
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Struktur Biaya &amp; Kompleksitas
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.complexityReason}
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            {data.cogsBreakdownNote}
          </p>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Catatan Teknis untuk Tim Maklon
          </h4>
          <ul className="space-y-1.5 text-sm leading-relaxed text-ink-secondary list-disc pl-4">
            {data.rdManufacturingNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function RegulatoryView({ data }: { data: RegulatoryOutput }) {
  const riskColor =
    data.overallRiskLevel === 'Rendah'
      ? 'text-[#2F6F4E]'
      : data.overallRiskLevel === 'Sedang'
        ? 'text-[#B45309]'
        : 'text-[#B91C1C]';

  return (
    <div className="space-y-7 animate-panel-in">
      <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-muted">Tingkat risiko iritasi &amp; kepatuhan:</span>
          <span className={`font-semibold ${riskColor}`}>
            {data.overallRiskLevel}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-ink-secondary">
          {data.safetySummary}
        </p>
      </div>

      {/* BPOM Claims Comparison */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#C5DBC9] bg-[#F3F8F4] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#23573C]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Klaim Pemasaran Aman (Sesuai BPOM)
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[#1F3A2C]">
            {data.safeClaims.map((claim, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="font-mono text-xs text-[#2F6F4E] pt-0.5 shrink-0">
                  +
                </span>
                <span>{claim}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#E5C5C5] bg-[#FDF5F5] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#9B2C2C]">
            <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
            Klaim Dilarang / Berisiko BPOM
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[#5C2222]">
            {data.prohibitedClaims.map((claim, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="font-mono text-xs text-[#B91C1C] pt-0.5 shrink-0">
                  ×
                </span>
                <span>{claim}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Compatibility Matrix */}
      <div className="space-y-3 border-t border-line pt-6">
        <h3 className="text-sm font-semibold text-ink">
          Kompatibilitas Antar-Bahan Aktif
        </h3>
        <div className="divide-y divide-line rounded-xl border border-line bg-surface">
          {data.ingredientCompatibility.map((item, idx) => {
            const tone =
              item.status === 'Aman'
                ? 'text-[#2F6F4E]'
                : item.status === 'Perlu Penyesuaian'
                  ? 'text-[#B45309]'
                  : 'text-[#B91C1C]';
            return (
              <div
                key={idx}
                className="flex flex-col gap-1.5 p-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div className="space-y-1 flex-1">
                  <div className="text-sm font-medium text-ink">{item.pair}</div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {item.detail}
                  </p>
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${tone}`}>
                  {item.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risks, Regulation & Required Tests */}
      <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-3">
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Potensi Risiko Iritasi
          </h4>
          <ul className="space-y-1.5 text-sm leading-relaxed text-ink-secondary list-disc pl-4">
            {data.irritationRisks.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Catatan Regulasi BPOM
          </h4>
          <ul className="space-y-1.5 text-sm leading-relaxed text-ink-secondary list-disc pl-4">
            {data.bpomRegulatoryNotes.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Pengujian Laboratorium Wajib
          </h4>
          <ul className="space-y-1.5 text-sm leading-relaxed text-ink-secondary list-disc pl-4">
            {data.requiredTests.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function PackagingView({ data }: { data: PackagingOutput }) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(data.mockupImagePrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="space-y-7 animate-panel-in">
      {/* Functional Packaging Spec */}
      <div className="grid gap-5 md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-xl border border-line bg-surface p-5">
          <div className="space-y-1">
            <div className="text-xs text-ink-muted">Jenis Wadah Utama</div>
            <h3 className="text-base font-semibold text-ink">
              {data.containerType}
            </h3>
          </div>
          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="text-xs text-ink-muted">Material</div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {data.materialSpec}
              </p>
            </div>
            <div className="space-y-1">
              <div className="text-xs text-ink-muted">Kapasitas &amp; Dimensi</div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {data.capacityAndDimensions}
              </p>
            </div>
          </div>
          <div className="space-y-1 border-t border-line pt-4">
            <div className="text-xs text-ink-muted">
              Alasan Perlindungan Bahan Aktif
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {data.protectionRationale}
            </p>
          </div>
        </div>

        <StudioImageFrame
          src={STUDIO_IMAGES.packagingMockup}
          alt="Referensi estetika kemasan skincare klinis minimalis"
          caption="Referensi suasana visual studio kemasan klinis-sage"
          aspectClass="aspect-[4/3]"
        />
      </div>

      {/* Visual Palette & Typography */}
      <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-2">
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-ink-muted">
            Palet Warna Identitas Visual
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.colorPalette.map((swatch) => (
              <div key={swatch.hex + swatch.name} className="space-y-1.5">
                <div
                  className="h-12 w-full rounded-lg border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-ink truncate">
                    {swatch.name}
                  </div>
                  <div className="font-mono text-[11px] text-ink-muted uppercase tabular-nums">
                    {swatch.hex}
                  </div>
                  <div className="text-[11px] text-ink-muted leading-snug">
                    {swatch.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-ink-muted">
            Arahan Tipografi Label
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.typographyDirection}
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            {data.mockupStyleNotes}
          </p>
        </div>
      </div>

      {/* Front & Back Label Draft */}
      <div className="grid gap-4 border-t border-line pt-6 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-line bg-[#FAFBF9] p-6 space-y-5">
          <div className="text-xs font-semibold text-ink-muted">
            Draf Teks Kemasan Depan
          </div>
          <div className="space-y-2 text-center py-4">
            <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-ink-muted">
              {data.frontLabelCopy.brandPlaceholder}
            </div>
            <div className="font-display text-2xl font-medium text-ink">
              {data.frontLabelCopy.productTitle}
            </div>
            <p className="text-xs text-ink-secondary max-w-xs mx-auto leading-relaxed">
              {data.frontLabelCopy.subtitle}
            </p>
            <p className="pt-2 text-xs text-sage font-medium">
              {data.frontLabelCopy.keyClaims.join(' · ')}
            </p>
          </div>
          <div className="border-t border-line pt-3 text-center font-mono text-xs text-ink-muted tabular-nums">
            {data.frontLabelCopy.netto}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
          <div className="text-xs font-semibold text-ink-muted">
            Draf Teks Kemasan Belakang
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {data.backLabelCopy.description}
          </p>
          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-ink">Cara Pakai</div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {data.backLabelCopy.howToUse}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-ink">Peringatan</div>
              <p className="text-xs leading-relaxed text-ink-muted">
                {data.backLabelCopy.cautionNote}
              </p>
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-ink">Penyimpanan</div>
              <p className="text-xs leading-relaxed text-ink-muted">
                {data.backLabelCopy.storageNote}
              </p>
            </div>
          </div>
          <div className="space-y-1 border-t border-line pt-3">
            <div className="text-[11px] font-semibold text-ink">Preview INCI</div>
            <p className="font-mono text-[11px] leading-relaxed text-ink-muted">
              {data.backLabelCopy.inciPreview}
            </p>
          </div>
        </div>
      </div>

      {/* AI Image Prompt Box */}
      <div className="rounded-xl border border-line bg-surface-muted/65 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-ink">
              Prompt Mockup Kemasan AI (Imagen / Nano Banana)
            </h4>
            <p className="text-xs text-ink-muted">
              Salin prompt ini untuk menghasilkan visualisasi produk fotorealistik.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-sage hover:text-sage whitespace-nowrap shrink-0"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2F6F4E]" aria-hidden="true" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Salin Prompt
              </>
            )}
          </button>
        </div>
        <pre className="whitespace-pre-wrap rounded-lg border border-line bg-surface p-4 font-mono text-xs leading-relaxed text-ink-secondary">
          {data.mockupImagePrompt}
        </pre>
      </div>
    </div>
  );
}

function LaunchView({ data }: { data: LaunchStrategyOutput }) {
  return (
    <div className="space-y-7 animate-panel-in">
      {/* Product Identity */}
      <div className="rounded-xl border border-sage-border bg-sage-soft/50 p-6 space-y-2.5">
        <div className="text-xs font-semibold text-sage">
          Konsep Nama &amp; Tagline Peluncuran
        </div>
        <h3 className="font-display text-3xl font-medium tracking-tight text-ink">
          {data.productName}
        </h3>
        <p className="text-base italic text-ink-secondary">
          “{data.tagline}”
        </p>
        <p className="pt-2 text-sm leading-relaxed text-ink-secondary max-w-[70ch]">
          {data.elevatorPitch}
        </p>
      </div>

      {/* Pricing Strategy */}
      <div className="grid gap-4 rounded-xl border border-line bg-surface p-5 sm:grid-cols-3">
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Estimasi HPP</div>
          <div className="font-mono text-base font-semibold text-ink tabular-nums">
            {data.pricingStrategy.estimatedHppRange}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Rekomendasi SRP</div>
          <div className="font-mono text-lg font-semibold text-sage tabular-nums">
            {formatIdr(data.pricingStrategy.recommendedSrpIdr)}
          </div>
          <div className="text-xs text-ink-muted">
            {data.pricingStrategy.srpTierLabel}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">Catatan Margin Kotor</div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {data.pricingStrategy.grossMarginNote}
          </p>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink-muted -mt-4">
        Strategi harga kanal: {data.pricingStrategy.channelPricingNotes}
      </p>

      {/* Usage & Layering */}
      <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-ink-muted">
            Narasi Edukasi Cara Pakai
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.usageEducation}
          </p>
        </div>
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-ink-muted">
            Panduan Layering &amp; Kombinasi
          </h4>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {data.layeringRoutine}
          </p>
        </div>
      </div>

      {/* 3 Launch Content Angles */}
      <div className="space-y-3 border-t border-line pt-6">
        <h4 className="text-sm font-semibold text-ink">
          3 Angle Konten Peluncuran (Aman BPOM)
        </h4>
        <div className="grid gap-4 lg:grid-cols-3">
          {data.launchContentAngles.map((angle, idx) => (
            <article
              key={idx}
              className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-5"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-sage">
                  0{idx + 1} · {angle.channel}
                </div>
                <h5 className="text-sm font-semibold text-ink leading-snug">
                  {angle.angleTitle}
                </h5>
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-ink-muted">Hook</div>
                  <p className="text-xs italic leading-relaxed text-ink">
                    “{angle.hook}”
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-ink-muted">
                    Pesan Utama
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {angle.keyMessage}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-ink-muted">
                    Format Konten
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {angle.formatIdea}
                  </p>
                </div>
              </div>
              <div className="border-t border-line pt-3 text-xs font-medium text-ink">
                CTA: {angle.cta}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function SkeletonLoader({ workingMessage }: { workingMessage: string }) {
  return (
    <div className="space-y-6 py-4" aria-live="polite">
      <div className="flex items-center gap-2.5 text-sm font-medium text-sage">
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        <span>{workingMessage}</span>
      </div>
      <div className="space-y-3 animate-pulse">
        <div className="h-6 w-2/3 rounded-md bg-surface-muted" />
        <div className="h-4 w-full rounded-md bg-surface-muted" />
        <div className="h-4 w-5/6 rounded-md bg-surface-muted" />
      </div>
      <div className="grid gap-4 pt-2 sm:grid-cols-2 animate-pulse">
        <div className="h-28 rounded-xl bg-surface-muted" />
        <div className="h-28 rounded-xl bg-surface-muted" />
      </div>
      <div className="space-y-2.5 pt-2 animate-pulse">
        <div className="h-10 rounded-lg bg-surface-muted" />
        <div className="h-10 rounded-lg bg-surface-muted" />
        <div className="h-10 rounded-lg bg-surface-muted" />
      </div>
    </div>
  );
}

export function AgentOutputView({
  activeAgent,
  brief,
  outputs,
  runMeta,
  isRunningAll,
  onRetryAgent,
  onSelectAgent,
  onStartPipeline,
  chatMessages,
  chatTarget,
  onChangeChatTarget,
  onSendChat,
  onClearChat,
  isChatSending,
  onOpenChatPanel,
}: AgentOutputViewProps) {
  const hasAnyOutputOrActivity = AGENTS.some(
    (a) => runMeta[a.id].status !== 'idle'
  );
  const currentDef = AGENTS.find((a) => a.id === activeAgent)!;
  const currentMeta = runMeta[activeAgent];
  const currentOutput = outputs[activeAgent];

  if (!hasAnyOutputOrActivity) {
    return (
      <main className="studio-scroll flex-1 bg-canvas p-5 lg:p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Compact Editorial Intro Strip */}
          <div className="grid items-center gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-[1.35fr_0.65fr]">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-sage">
                DermaForge Studio · 5 Agen R&amp;D Skincare
              </p>
              <h2 className="font-display text-2xl font-medium leading-tight tracking-tight text-ink">
                Diskusi langsung atau jalankan pipeline R&amp;D dari nol
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary max-w-[56ch] sm:text-sm">
                Mulai tanya jawab dengan 5 agen AI spesialis di bawah, atau jalankan analisis berurutan penuh berdasarkan brief di panel kiri.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStartPipeline}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-hover whitespace-nowrap"
                >
                  Jalankan Pipeline 5 Agen
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-[11px] text-ink-muted">
                  ±25–40 dtk untuk laporan lengkap
                </span>
              </div>
            </div>

            <div className="hidden sm:block">
              <StudioImageFrame
                src={STUDIO_IMAGES.heroLab}
                alt="Meja formulasi laboratorium skincare modern dengan botol pipet kaca sage dan bahan botani"
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>

          {/* Primary Homepage Multi-Agent Chatbox */}
          <MultiAgentChatbox
            variant="home"
            messages={chatMessages}
            targetAgent={chatTarget}
            onChangeTarget={onChangeChatTarget}
            onSendMessage={onSendChat}
            onClearChat={onClearChat}
            isSending={isChatSending}
            brief={brief}
            outputs={outputs}
            onJumpToAgent={onSelectAgent}
          />

          {/* Compact 5-Agent Sequence Overview */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">
              Alur Kerja 5 Agen Spesialis
            </h3>
            <div className="divide-y divide-line rounded-xl border border-line bg-surface">
              {AGENTS.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => onSelectAgent(agent.id)}
                  className="flex w-full flex-col gap-1 px-5 py-3.5 text-left transition-colors hover:bg-surface-muted/50 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-xs font-medium text-sage tabular-nums shrink-0">
                      0{agent.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ink">
                        {agent.title}
                      </div>
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {agent.deliverableSummary}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-ink-muted whitespace-nowrap shrink-0">
                    {agent.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="studio-scroll flex-1 bg-canvas p-5 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <AgentHeader
          agentId={activeAgent}
          meta={currentMeta}
          canRetry={currentMeta.status === 'done' || currentMeta.status === 'error'}
          isRunningAll={isRunningAll}
          onRetry={() => onRetryAgent(activeAgent)}
        />

        {currentMeta.status === 'running' && (
          <SkeletonLoader workingMessage={currentDef.workingMessage} />
        )}

        {currentMeta.status === 'error' && (
          <div className="rounded-xl border border-[#E5C5C5] bg-[#FDF5F5] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="h-5 w-5 text-[#B91C1C] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#9B2C2C]">
                  Agen 0{activeAgent} gagal menyelesaikan tugas
                </h3>
                <p className="text-sm leading-relaxed text-[#5C2222]">
                  {currentMeta.error || 'Terjadi kendala tidak terduga pada permintaan API.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onRetryAgent(activeAgent)}
              disabled={isRunningAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9B2C2C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7F2323] disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Coba Ulang Agen 0{activeAgent}
            </button>
          </div>
        )}

        {currentMeta.status === 'idle' && (
          <div className="rounded-xl border border-line bg-surface p-8 text-center space-y-3">
            <p className="text-sm font-medium text-ink">
              Agen 0{activeAgent} ({currentDef.shortLabel}) menunggu giliran
            </p>
            <p className="text-xs leading-relaxed text-ink-muted max-w-md mx-auto">
              {currentDef.deliverableSummary}
            </p>
            {activeAgent === 1 || outputs[(activeAgent - 1) as AgentId] ? (
              <div className="pt-2">
                <button
                  type="button"
                  disabled={isRunningAll}
                  onClick={() => onRetryAgent(activeAgent)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-sage hover:text-sage disabled:opacity-45"
                >
                  Jalankan Agen 0{activeAgent} Sekarang
                </button>
              </div>
            ) : null}
          </div>
        )}

        {currentMeta.status === 'done' && currentOutput && (
          <>
            {activeAgent === 1 && (
              <MarketView data={currentOutput as MarketResearchOutput} />
            )}
            {activeAgent === 2 && (
              <FormulationView data={currentOutput as FormulationOutput} />
            )}
            {activeAgent === 3 && (
              <RegulatoryView data={currentOutput as RegulatoryOutput} />
            )}
            {activeAgent === 4 && (
              <PackagingView data={currentOutput as PackagingOutput} />
            )}
            {activeAgent === 5 && (
              <LaunchView data={currentOutput as LaunchStrategyOutput} />
            )}
          </>
        )}

        {/* Next / Previous Agent Navigation Footer + Quick Chat Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <button
            type="button"
            disabled={activeAgent === 1}
            onClick={() => onSelectAgent((activeAgent - 1) as AgentId)}
            className="text-xs font-medium text-ink-secondary hover:text-ink disabled:opacity-35"
          >
            ← Tahap Sebelumnya
          </button>
          <button
            type="button"
            onClick={onOpenChatPanel}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage hover:text-sage-hover"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Diskusikan hasil Agen 0{activeAgent}
          </button>
          <button
            type="button"
            disabled={activeAgent === 5}
            onClick={() => onSelectAgent((activeAgent + 1) as AgentId)}
            className="text-xs font-medium text-sage hover:text-sage-hover disabled:opacity-35"
          >
            Tahap Berikutnya →
          </button>
        </div>
      </div>
    </main>
  );
}
