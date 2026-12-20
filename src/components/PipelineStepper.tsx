import { Check, Loader2, AlertCircle, Circle, MessageSquare } from 'lucide-react';
import type { AgentId, AgentRunMeta } from '../types';
import { AGENTS } from '../lib/agentsMeta';

interface PipelineStepperProps {
  activeAgent: AgentId;
  onSelectAgent: (id: AgentId) => void;
  runMeta: Record<AgentId, AgentRunMeta>;
  isRunningAll: boolean;
  onOpenChat: () => void;
}

const STATUS_LABEL: Record<AgentRunMeta['status'], string> = {
  idle: 'Menunggu',
  running: 'Memproses',
  done: 'Selesai',
  error: 'Gagal',
};

export function PipelineStepper({
  activeAgent,
  onSelectAgent,
  runMeta,
  isRunningAll,
  onOpenChat,
}: PipelineStepperProps) {
  const completedCount = AGENTS.filter((a) => runMeta[a.id].status === 'done').length;
  const activeRunningCount = AGENTS.filter((a) => runMeta[a.id].status === 'running').length;
  const progressPercent = Math.min(
    100,
    ((completedCount + activeRunningCount * 0.45) / AGENTS.length) * 100
  );

  return (
    <section
      aria-label="Pipeline pengembangan produk 5 agen"
      className="border-b border-line bg-surface"
    >
      <div className="mx-auto max-w-[1600px] px-5 lg:px-8">
        <div className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-display text-lg font-medium tracking-tight text-ink whitespace-nowrap">
              Alur Pengembangan R&D
            </h1>
            <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap">
              {completedCount} dari {AGENTS.length} tahap selesai
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isRunningAll && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-sage whitespace-nowrap shrink-0">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Tim multi-agent sedang bekerja berurutan
              </span>
            )}
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sage-border bg-sage-soft/75 px-3 py-1.5 text-xs font-semibold text-sage transition-colors hover:bg-sage hover:text-white whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Tanya Tim Agen
            </button>
          </div>
        </div>

        {/* 5-Stage Horizontal Stepper Tabs */}
        <div
          role="tablist"
          aria-label="Tahap agen spesialis"
          className="grid grid-cols-2 gap-1.5 pb-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-2"
        >
          {AGENTS.map((agent) => {
            const meta = runMeta[agent.id];
            const isSelected = activeAgent === agent.id;

            const statusColor =
              meta.status === 'done'
                ? 'text-[#2F6F4E]'
                : meta.status === 'running'
                  ? 'text-sage'
                  : meta.status === 'error'
                    ? 'text-[#B91C1C]'
                    : 'text-ink-muted';

            return (
              <button
                key={agent.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectAgent(agent.id)}
                className={`group flex flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-sage bg-sage-soft/75'
                    : 'border-line bg-surface hover:border-line-strong hover:bg-surface-muted/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                    0{agent.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${statusColor}`}
                  >
                    {meta.status === 'done' && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    {meta.status === 'running' && (
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                    )}
                    {meta.status === 'error' && (
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                    )}
                    {meta.status === 'idle' && (
                      <Circle className="h-2.5 w-2.5 opacity-50" aria-hidden="true" />
                    )}
                    {STATUS_LABEL[meta.status]}
                  </span>
                </div>
                <div
                  className={`truncate text-sm font-semibold ${
                    isSelected ? 'text-ink' : 'text-ink-secondary group-hover:text-ink'
                  }`}
                >
                  {agent.shortLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle hairline progress bar */}
      <div className="h-[2px] w-full bg-surface-muted overflow-hidden">
        <div
          className="h-full bg-sage transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </section>
  );
}
