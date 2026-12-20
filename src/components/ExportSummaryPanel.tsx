import { useMemo, useState } from 'react';
import { Copy, Check, Download, FileText, AlertCircle } from 'lucide-react';
import type {
  AgentId,
  AgentOutputs,
  ChatMessage,
  ChatTarget,
  ProductBrief,
} from '../types';
import { buildFullMarkdownBrief, formatIdr } from '../lib/agentsMeta';
import { MultiAgentChatbox } from './MultiAgentChatbox';

export type ExportPanelTab = 'summary' | 'chat' | 'markdown';

interface ExportSummaryPanelProps {
  brief: ProductBrief;
  outputs: AgentOutputs;
  activeTab: ExportPanelTab;
  onChangeTab: (tab: ExportPanelTab) => void;
  chatMessages: ChatMessage[];
  chatTarget: ChatTarget;
  onChangeChatTarget: (target: ChatTarget) => void;
  onSendChat: (text: string, targetOverride?: ChatTarget) => void;
  onClearChat: () => void;
  isChatSending: boolean;
  onSelectAgent: (id: AgentId) => void;
}

export function ExportSummaryPanel({
  brief,
  outputs,
  activeTab,
  onChangeTab,
  chatMessages,
  chatTarget,
  onChangeChatTarget,
  onSendChat,
  onClearChat,
  isChatSending,
  onSelectAgent,
}: ExportSummaryPanelProps) {
  const [copied, setCopied] = useState(false);

  const completedCount = Object.values(outputs).filter(Boolean).length;
  const markdownDoc = useMemo(
    () => buildFullMarkdownBrief(brief, outputs),
    [brief, outputs]
  );

  const fileSlug = useMemo(() => {
    const raw =
      outputs[5]?.productName || `${brief.productType}-${brief.skinConcern}`;
    return raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'dermaforge-brief';
  }, [brief.productType, brief.skinConcern, outputs]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownDoc);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors gracefully
    }
  };

  const handleDownload = (ext: 'md' | 'txt') => {
    const mime =
      ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([markdownDoc], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dermaforge-rd-brief-${fileSlug}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <aside
      aria-label="Panel hasil akhir dan ekspor"
      className="flex flex-col border-t border-line bg-surface xl:border-t-0 xl:border-l"
    >
      {/* Header & View Toggle */}
      <div className="space-y-3 border-b border-line p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Product Brief Lengkap
          </h2>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {completedCount}/5
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => onChangeTab('summary')}
            className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'summary'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Ringkasan
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('chat')}
            className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-surface text-sage shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Chat AI
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('markdown')}
            className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'markdown'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Markdown
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      {activeTab === 'chat' ? (
        <div className="flex flex-1 flex-col p-4">
          <MultiAgentChatbox
            variant="panel"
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
        </div>
      ) : (
        <div className="studio-scroll flex-1 space-y-5 p-5">
        {/* Mandatory Clinical & Lab Disclaimer */}
        <div className="rounded-xl border border-[#E5DEC9] bg-surface-warm p-4 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5B1F]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Disclaimer Laboratorium &amp; BPOM
          </div>
          <p className="text-[11px] leading-relaxed text-[#5C4924]">
            Draf formula dan klaim ini merupakan konsep awal untuk diskusi pra-maklon. Wajib diuji coba secara fisik di laboratorium oleh apoteker atau formulator bersertifikat serta melalui proses notifikasi resmi BPOM sebelum diproduksi massal.
          </p>
        </div>

        {activeTab === 'summary' ? (
          <div className="space-y-4">
            {/* Brief Snapshot */}
            <div className="space-y-2 border-b border-line pb-4">
              <div className="text-xs font-semibold text-ink-muted">
                Parameter Konsep
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Masalah Kulit</dt>
                  <dd className="text-right font-medium text-ink">
                    {brief.skinConcern || '-'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Format</dt>
                  <dd className="text-right font-medium text-ink">
                    {brief.productType} · {brief.volumeMl || '-'} ml/g
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Segmen</dt>
                  <dd className="text-right font-medium text-ink">
                    {brief.priceTier}
                  </dd>
                </div>
              </dl>
            </div>

            {completedCount === 0 ? (
              <div className="py-6 text-center space-y-2">
                <FileText
                  className="mx-auto h-6 w-6 text-ink-muted/60"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-ink-muted">
                  Ringkasan terpadu akan terisi otomatis seiring selesainya masing-masing agen AI.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {outputs[5] && (
                  <div className="space-y-1 border-b border-line pb-4">
                    <div className="text-[11px] font-medium text-sage">
                      Identitas Produk Final
                    </div>
                    <div className="font-display text-lg font-medium text-ink">
                      {outputs[5].productName}
                    </div>
                    <p className="text-xs italic text-ink-secondary">
                      “{outputs[5].tagline}”
                    </p>
                  </div>
                )}

                {outputs[1] && (
                  <div className="space-y-1.5 border-b border-line pb-4">
                    <div className="text-[11px] font-semibold text-ink-muted">
                      01 · Bahan Aktif Utama
                    </div>
                    <ul className="space-y-1 text-xs text-ink-secondary">
                      {outputs[1].heroIngredients.map((ing) => (
                        <li
                          key={ing.name}
                          className="flex items-baseline justify-between gap-2"
                        >
                          <span className="font-medium text-ink">{ing.name}</span>
                          <span className="font-mono text-[11px] text-sage tabular-nums shrink-0">
                            {ing.recommendedRange}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {outputs[2] && (
                  <div className="space-y-1.5 border-b border-line pb-4">
                    <div className="text-[11px] font-semibold text-ink-muted">
                      02 · Ringkasan Formula &amp; HPP
                    </div>
                    <dl className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Target pH</dt>
                        <dd className="font-mono font-medium text-ink tabular-nums">
                          {outputs[2].targetPh}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Kompleksitas</dt>
                        <dd className="font-medium text-ink">
                          {outputs[2].productionComplexity}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Estimasi HPP</dt>
                        <dd className="font-mono font-medium text-ink tabular-nums">
                          {formatIdr(outputs[2].estimatedCogsMinIdr)} –{' '}
                          {formatIdr(outputs[2].estimatedCogsMaxIdr)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {outputs[3] && (
                  <div className="space-y-1.5 border-b border-line pb-4">
                    <div className="text-[11px] font-semibold text-ink-muted">
                      03 · Status Keamanan &amp; BPOM
                    </div>
                    <p className="text-xs text-ink-secondary">
                      Risiko iritasi:{' '}
                      <span className="font-semibold text-ink">
                        {outputs[3].overallRiskLevel}
                      </span>{' '}
                      · {outputs[3].safeClaims.length} klaim aman ·{' '}
                      {outputs[3].prohibitedClaims.length} klaim dilarang
                    </p>
                  </div>
                )}

                {outputs[4] && (
                  <div className="space-y-1 border-b border-line pb-4">
                    <div className="text-[11px] font-semibold text-ink-muted">
                      04 · Kemasan Terpilih
                    </div>
                    <p className="text-xs font-medium text-ink">
                      {outputs[4].containerType}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {outputs[4].capacityAndDimensions}
                    </p>
                  </div>
                )}

                {outputs[5] && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-ink-muted">
                      05 · Rekomendasi Harga Jual (SRP)
                    </div>
                    <div className="font-mono text-base font-semibold text-sage tabular-nums">
                      {formatIdr(outputs[5].pricingStrategy.recommendedSrpIdr)}
                    </div>
                    <p className="text-[11px] leading-relaxed text-ink-muted">
                      {outputs[5].pricingStrategy.grossMarginNote}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <pre className="whitespace-pre-wrap break-words rounded-lg border border-line bg-surface-muted/60 p-3.5 font-mono text-[11px] leading-relaxed text-ink-secondary">
            {markdownDoc}
          </pre>
        )}
        </div>
      )}

      {/* Export Controls (hidden during chat so composer gets full focus) */}
      {activeTab !== 'chat' && (
        <div className="space-y-2 border-t border-line bg-surface p-4 lg:px-5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={completedCount === 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-sage hover:bg-sage-soft hover:text-sage disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2F6F4E]" aria-hidden="true" />
                Brief Produk Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Salin Brief Produk
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDownload('md')}
              disabled={completedCount === 0}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-sage px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-hover disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh .md
            </button>
            <button
              type="button"
              onClick={() => handleDownload('txt')}
              disabled={completedCount === 0}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface-muted/60 px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh .txt
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
