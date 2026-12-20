import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, Trash2, ArrowUpRight, AlertCircle } from 'lucide-react';
import type {
  AgentId,
  AgentOutputs,
  ChatMessage,
  ChatTarget,
  ProductBrief,
} from '../types';
import { AGENTS } from '../lib/agentsMeta';

interface MultiAgentChatboxProps {
  variant: 'panel' | 'home' | 'full';
  messages: ChatMessage[];
  targetAgent: ChatTarget;
  onChangeTarget: (target: ChatTarget) => void;
  onSendMessage: (text: string, targetOverride?: ChatTarget) => void;
  onClearChat: () => void;
  isSending: boolean;
  brief: ProductBrief;
  outputs: AgentOutputs;
  onJumpToAgent?: (id: AgentId) => void;
}

const STARTER_PROMPTS = [
  'Kalau bahan aktifnya diganti agar ramah bumil, apa yang perlu diubah?',
  'Bandingkan botol airless pump vs dropper untuk target HPP kita.',
  'Apakah klaim "redakan jerawat dalam 3 hari" aman menurut BPOM?',
  'Buatkan 3 ide hook TikTok yang menarik tanpa overclaim.',
];

function getTargetShortLabel(target: ChatTarget): string {
  if (target === 'auto') return 'Semua Tim';
  const found = AGENTS.find((a) => a.id === target);
  return found ? `0${found.id} ${found.shortLabel}` : 'Agen';
}

export function MultiAgentChatbox({
  variant,
  messages,
  targetAgent,
  onChangeTarget,
  onSendMessage,
  onClearChat,
  isSending,
  brief,
  outputs,
  onJumpToAgent,
}: MultiAgentChatboxProps) {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const completedCount = Object.values(outputs).filter(Boolean).length;

  useEffect(() => {
    if (messages.length > 0 || isSending) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length, isSending]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isSending) return;
    setDraft('');
    onSendMessage(cleaned);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isFull = variant === 'full';
  const isHome = variant === 'home';

  return (
    <div
      className={
        isFull
          ? 'mx-auto flex h-[calc(100vh-4rem)] w-full max-w-5xl flex-col px-5 py-6 lg:px-8'
          : isHome
            ? 'flex flex-col rounded-xl border border-line bg-surface p-5 lg:p-6'
            : 'flex h-full min-h-[420px] flex-col'
      }
    >
      {/* Header */}
      <div
        className={`flex flex-col gap-3 ${
          isFull ? 'border-b border-line pb-4' : 'pb-3.5 border-b border-line'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            {isFull ? (
              <>
                <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
                  Ruang Diskusi Multi-Agent
                </h1>
                <p className="text-xs text-ink-secondary">
                  {brief.productType} · {brief.skinConcern} · {brief.priceTier}
                  {' · '}
                  <span className="tabular-nums">
                    {completedCount}/5 konteks pipeline tersedia
                  </span>
                </p>
              </>
            ) : isHome ? (
              <>
                <h3 className="text-base font-semibold tracking-tight text-ink">
                  Chatbox Tim R&amp;D Multi-Agent
                </h3>
                <p className="text-xs text-ink-secondary">
                  Tanya langsung ke semua tim otomatis atau pilih salah satu spesialis untuk diskusi formula, regulasi BPOM, kemasan, dan strategi peluncuran.
                </p>
              </>
            ) : (
              <>
                <div className="text-xs font-semibold text-ink">
                  Diskusi Langsung dengan 5 Agen
                </div>
                <p className="text-[11px] text-ink-muted">
                  Tanya satu spesialis atau biarkan tim memilih agen relevan otomatis.
                </p>
              </>
            )}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              disabled={isSending}
              aria-label="Hapus riwayat diskusi"
              className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink-muted transition-colors hover:border-[#E5C5C5] hover:bg-[#FDF5F5] hover:text-[#B91C1C] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Bersihkan
            </button>
          )}
        </div>

        {/* Agent Target Selector */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            disabled={isSending}
            onClick={() => onChangeTarget('auto')}
            className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
              targetAgent === 'auto'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Semua Tim (Auto)
          </button>
          {AGENTS.map((agent) => {
            const active = targetAgent === agent.id;
            return (
              <button
                key={agent.id}
                type="button"
                disabled={isSending}
                onClick={() => onChangeTarget(agent.id)}
                className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-50 ${
                  active
                    ? 'bg-surface text-sage shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                0{agent.id} {agent.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages Feed */}
      <div
        className={`studio-scroll flex-1 overflow-y-auto ${
          isFull
            ? 'py-6 space-y-5'
            : isHome
              ? 'py-4 space-y-4 min-h-[210px] max-h-[420px]'
              : 'py-4 space-y-4 max-h-[460px]'
        }`}
      >
        {messages.length === 0 ? (
          <div className={`space-y-3 ${isHome ? 'py-2' : 'py-4'}`}>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-ink">
                Mulai diskusi tim R&amp;D
              </p>
              <p className="text-xs leading-relaxed text-ink-muted">
                Ajukan revisi bahan aktif, cek keamanan klaim BPOM, negosiasi trade-off HPP vs kemasan, atau minta ide konten peluncuran.
              </p>
            </div>
            <div
              className={`grid gap-2 ${
                isFull || isHome ? 'sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendMessage(prompt)}
                  className="rounded-lg border border-line bg-surface p-3 text-left text-xs leading-relaxed text-ink-secondary transition-colors hover:border-sage-border hover:bg-sage-soft/50 hover:text-ink disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1">
                  <span className="text-[11px] text-ink-muted">
                    Anda · ke {getTargetShortLabel(msg.target ?? 'auto')}
                  </span>
                  <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-sage px-4 py-2.5 text-xs leading-relaxed text-white sm:text-sm">
                    {msg.text}
                  </div>
                </div>
              );
            }

            if (msg.role === 'error') {
              return (
                <div
                  key={msg.id}
                  className="flex items-start gap-2 rounded-xl border border-[#E5C5C5] bg-[#FDF5F5] p-3.5 text-xs leading-relaxed text-[#7F2323]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                  <span>{msg.text}</span>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-2.5 animate-panel-in">
                {(msg.replies || []).map((reply, idx) => (
                  <div
                    key={`${msg.id}-${reply.agentId}-${idx}`}
                    className="rounded-xl border border-line bg-surface p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
                      <div className="flex items-center gap-2 text-xs min-w-0">
                        <span className="font-mono font-semibold text-sage tabular-nums shrink-0">
                          0{reply.agentId}
                        </span>
                        <span className="font-semibold text-ink truncate">
                          {reply.agentRole}
                        </span>
                      </div>
                      {onJumpToAgent && (
                        <button
                          type="button"
                          onClick={() => onJumpToAgent(reply.agentId)}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ink-muted hover:text-sage whitespace-nowrap shrink-0"
                        >
                          Buka tab
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <p className="whitespace-pre-line text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      {reply.reply}
                    </p>

                    {reply.followUpSuggestion && (
                      <div className="pt-1">
                        <button
                          type="button"
                          disabled={isSending}
                          onClick={() =>
                            onSendMessage(reply.followUpSuggestion!, reply.agentId)
                          }
                          className="text-left text-[11px] font-medium text-sage hover:text-sage-hover hover:underline disabled:opacity-50"
                        >
                          Tanyakan lanjut: “{reply.followUpSuggestion}”
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-muted/70 px-4 py-3 text-xs font-medium text-sage">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            <span>
              {targetAgent === 'auto'
                ? 'Menyusun tanggapan dari agen yang paling relevan...'
                : `Agen 0${targetAgent} sedang menyiapkan jawaban...`}
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className={`mt-auto border-t border-line ${isFull ? 'pt-4' : 'pt-3'}`}
      >
        <div className="flex items-end gap-2 rounded-xl border border-line-strong bg-surface p-2 focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/15">
          <textarea
            rows={isFull ? 2 : 2}
            value={draft}
            disabled={isSending}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              targetAgent === 'auto'
                ? 'Tulis pertanyaan untuk tim R&D (misal: ganti bahan aktif, cek BPOM, hitung margin)...'
                : `Tanya langsung ke ${getTargetShortLabel(targetAgent)}...`
            }
            className="flex-1 resize-none bg-transparent px-2 py-1 text-xs leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none disabled:opacity-50 sm:text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isSending}
            aria-label="Kirim pesan"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-sage px-3.5 text-xs font-semibold text-white transition-colors hover:bg-sage-hover disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            {isSending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Kirim</span>
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-ink-muted">
          Tekan Enter untuk mengirim · Shift + Enter untuk baris baru
        </p>
      </form>
    </div>
  );
}
