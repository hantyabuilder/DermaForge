/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AgentId,
  AgentOutputs,
  AgentRunMeta,
  ChatMessage,
  ChatTarget,
  ProductBrief,
  SavedSession,
} from './types';
import { DEFAULT_BRIEF } from './lib/agentsMeta';
import { StudioHeader, type StudioView } from './components/StudioHeader';
import { PipelineStepper } from './components/PipelineStepper';
import { BriefSidebar } from './components/BriefSidebar';
import { AgentOutputView } from './components/AgentOutputView';
import {
  ExportSummaryPanel,
  type ExportPanelTab,
} from './components/ExportSummaryPanel';
import { MultiAgentChatbox } from './components/MultiAgentChatbox';
import {
  HistoryView,
  IngredientCatalogView,
} from './components/SecondaryViews';

const HISTORY_STORAGE_KEY = 'dermaforge_rd_history_v1';
const CHAT_STORAGE_KEY = 'dermaforge_rd_chat_v1';

const INITIAL_RUN_META: Record<AgentId, AgentRunMeta> = {
  1: { status: 'idle' },
  2: { status: 'idle' },
  3: { status: 'idle' },
  4: { status: 'idle' },
  5: { status: 'idle' },
};

function loadSavedHistory(): SavedSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>('studio');
  const [exportTab, setExportTab] = useState<ExportPanelTab>('summary');
  const [brief, setBrief] = useState<ProductBrief>(DEFAULT_BRIEF);
  const [activeAgent, setActiveAgent] = useState<AgentId>(1);
  const [outputs, setOutputs] = useState<AgentOutputs>({});
  const [runMeta, setRunMeta] =
    useState<Record<AgentId, AgentRunMeta>>(INITIAL_RUN_META);
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [sessions, setSessions] = useState<SavedSession[]>(() =>
    loadSavedHistory()
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadSavedChat()
  );
  const [chatTarget, setChatTarget] = useState<ChatTarget>('auto');
  const [isChatSending, setIsChatSending] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // Ignore storage quota issues
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages.slice(-40)));
    } catch {
      // Ignore storage quota issues
    }
  }, [chatMessages]);

  const persistSession = useCallback(
    (finalBrief: ProductBrief, finalOutputs: AgentOutputs) => {
      if (Object.keys(finalOutputs).length === 0) return;
      const title =
        finalOutputs[5]?.productName ||
        `${finalBrief.productType} ${finalBrief.skinConcern}`;
      const newEntry: SavedSession = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        title,
        brief: finalBrief,
        outputs: finalOutputs,
      };
      setSessions((prev) => [newEntry, ...prev].slice(0, 20));
    },
    []
  );

  const executeSingleAgent = useCallback(
    async (
      agentId: AgentId,
      targetBrief: ProductBrief,
      currentOutputs: AgentOutputs,
      signal: AbortSignal
    ): Promise<AgentOutputs | null> => {
      setRunMeta((prev) => ({
        ...prev,
        [agentId]: { status: 'running' },
      }));
      setActiveAgent(agentId);

      try {
        const res = await fetch('/api/agents/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentId,
            brief: targetBrief,
            context: currentOutputs,
          }),
          signal,
        });

        const payload = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            payload?.error || `Permintaan gagal (status ${res.status}).`
          );
        }

        const nextOutputs: AgentOutputs = {
          ...currentOutputs,
          [agentId]: payload.output,
        };

        setOutputs(nextOutputs);
        setRunMeta((prev) => ({
          ...prev,
          [agentId]: {
            status: 'done',
            completedAt: payload.completedAt,
            durationMs: payload.durationMs,
          },
        }));

        return nextOutputs;
      } catch (err) {
        if (signal.aborted) {
          setRunMeta((prev) => ({
            ...prev,
            [agentId]: { status: 'idle' },
          }));
          return null;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Tidak dapat terhubung ke server AI.';
        setRunMeta((prev) => ({
          ...prev,
          [agentId]: { status: 'error', error: message },
        }));
        return null;
      }
    },
    []
  );

  const handleRunPipeline = useCallback(async () => {
    if (isRunningAll) return;
    setActiveView('studio');

    const controller = new AbortController();
    abortRef.current = controller;

    setIsRunningAll(true);
    setOutputs({});
    setRunMeta(INITIAL_RUN_META);

    let rollingOutputs: AgentOutputs = {};
    const sequence: AgentId[] = [1, 2, 3, 4, 5];

    for (const id of sequence) {
      if (controller.signal.aborted) break;
      const result = await executeSingleAgent(
        id,
        brief,
        rollingOutputs,
        controller.signal
      );
      if (!result) break;
      rollingOutputs = result;
    }

    if (Object.keys(rollingOutputs).length > 0 && !controller.signal.aborted) {
      persistSession(brief, rollingOutputs);
    }

    setIsRunningAll(false);
    abortRef.current = null;
  }, [brief, executeSingleAgent, isRunningAll, persistSession]);

  const handleCancelPipeline = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsRunningAll(false);
  }, []);

  const handleRetryAgent = useCallback(
    async (agentId: AgentId) => {
      if (isRunningAll) return;
      const controller = new AbortController();
      abortRef.current = controller;
      setIsRunningAll(true);

      const updated = await executeSingleAgent(
        agentId,
        brief,
        outputs,
        controller.signal
      );
      if (updated) {
        persistSession(brief, updated);
      }

      setIsRunningAll(false);
      abortRef.current = null;
    },
    [brief, executeSingleAgent, isRunningAll, outputs, persistSession]
  );

  const handleNewBrief = useCallback(() => {
    handleCancelPipeline();
    setBrief(DEFAULT_BRIEF);
    setOutputs({});
    setRunMeta(INITIAL_RUN_META);
    setActiveAgent(1);
    setChatMessages([]);
    setChatTarget('auto');
    setExportTab('summary');
    setActiveView('studio');
  }, [handleCancelPipeline]);

  const handleSendChat = useCallback(
    async (text: string, targetOverride?: ChatTarget) => {
      const cleaned = text.trim();
      if (!cleaned || isChatSending) return;

      const resolvedTarget = targetOverride ?? chatTarget;
      if (targetOverride !== undefined) {
        setChatTarget(targetOverride);
      }

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        createdAt: new Date().toISOString(),
        text: cleaned,
        target: resolvedTarget,
      };

      const historyPayload = chatMessages
        .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } => m.role !== 'error')
        .slice(-8)
        .map((m) => ({
          role: m.role,
          text: m.text,
          replies: m.replies,
        }));

      setChatMessages((prev) => [...prev, userMsg]);
      setIsChatSending(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleaned,
            targetAgent: resolvedTarget,
            brief,
            outputs,
            history: historyPayload,
          }),
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            payload?.error || `Gagal mengirim pesan (status ${res.status}).`
          );
        }

        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          createdAt: new Date().toISOString(),
          replies: payload.replies || [],
        };
        setChatMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Tidak dapat terhubung ke server diskusi AI.';
        setChatMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            createdAt: new Date().toISOString(),
            text: message,
          },
        ]);
      } finally {
        setIsChatSending(false);
      }
    },
    [brief, chatMessages, chatTarget, isChatSending, outputs]
  );

  const handleClearChat = useCallback(() => {
    setChatMessages([]);
  }, []);

  const handleOpenChatFromStudio = useCallback(() => {
    setExportTab('chat');
  }, []);

  const handleJumpToAgent = useCallback((id: AgentId) => {
    setActiveAgent(id);
    setActiveView('studio');
  }, []);

  const handleOpenSession = useCallback(
    (session: SavedSession) => {
      handleCancelPipeline();
      setBrief(session.brief);
      setOutputs(session.outputs);
      const nextMeta: Record<AgentId, AgentRunMeta> = {
        1: { status: session.outputs[1] ? 'done' : 'idle' },
        2: { status: session.outputs[2] ? 'done' : 'idle' },
        3: { status: session.outputs[3] ? 'done' : 'idle' },
        4: { status: session.outputs[4] ? 'done' : 'idle' },
        5: { status: session.outputs[5] ? 'done' : 'idle' },
      };
      setRunMeta(nextMeta);
      setActiveAgent(session.outputs[5] ? 5 : 1);
      setActiveView('studio');
    },
    [handleCancelPipeline]
  );

  const handleDeleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const hasAnyOutput = Object.values(outputs).some(Boolean);
  const userChatCount = chatMessages.filter((m) => m.role === 'user').length;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <StudioHeader
        activeView={activeView}
        onChangeView={setActiveView}
        onNewBrief={handleNewBrief}
        historyCount={sessions.length}
        chatCount={userChatCount}
      />

      {activeView === 'studio' && (
        <div className="flex flex-1 flex-col">
          <PipelineStepper
            activeAgent={activeAgent}
            onSelectAgent={setActiveAgent}
            runMeta={runMeta}
            isRunningAll={isRunningAll}
            onOpenChat={handleOpenChatFromStudio}
          />

          <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 lg:grid-cols-[328px_1fr] xl:grid-cols-[328px_minmax(0,1fr)_372px]">
            <BriefSidebar
              brief={brief}
              onChangeBrief={setBrief}
              onRunPipeline={handleRunPipeline}
              onCancelPipeline={handleCancelPipeline}
              onResetBrief={handleNewBrief}
              isRunning={isRunningAll}
              hasAnyOutput={hasAnyOutput}
            />

            <AgentOutputView
              activeAgent={activeAgent}
              brief={brief}
              outputs={outputs}
              runMeta={runMeta}
              isRunningAll={isRunningAll}
              onRetryAgent={handleRetryAgent}
              onSelectAgent={setActiveAgent}
              onStartPipeline={handleRunPipeline}
              chatMessages={chatMessages}
              chatTarget={chatTarget}
              onChangeChatTarget={setChatTarget}
              onSendChat={handleSendChat}
              onClearChat={handleClearChat}
              isChatSending={isChatSending}
              onOpenChatPanel={handleOpenChatFromStudio}
            />

            <ExportSummaryPanel
              brief={brief}
              outputs={outputs}
              activeTab={exportTab}
              onChangeTab={setExportTab}
              chatMessages={chatMessages}
              chatTarget={chatTarget}
              onChangeChatTarget={setChatTarget}
              onSendChat={handleSendChat}
              onClearChat={handleClearChat}
              isChatSending={isChatSending}
              onSelectAgent={setActiveAgent}
            />
          </div>
        </div>
      )}

      {activeView === 'chat' && (
        <MultiAgentChatbox
          variant="full"
          messages={chatMessages}
          targetAgent={chatTarget}
          onChangeTarget={setChatTarget}
          onSendMessage={handleSendChat}
          onClearChat={handleClearChat}
          isSending={isChatSending}
          brief={brief}
          outputs={outputs}
          onJumpToAgent={handleJumpToAgent}
        />
      )}

      {activeView === 'ingredients' && <IngredientCatalogView />}

      {activeView === 'history' && (
        <HistoryView
          sessions={sessions}
          onOpenSession={handleOpenSession}
          onDeleteSession={handleDeleteSession}
          onGoToStudio={() => setActiveView('studio')}
        />
      )}
    </div>
  );
}
