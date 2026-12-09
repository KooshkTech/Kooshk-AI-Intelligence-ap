import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileCheck2,
  History,
  LoaderCircle,
  LockKeyhole,
  Search,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { ApiRequestError } from '@/lib/api';
import { queryRag } from '@/lib/rag';
import { Panel } from '@/components/panel';
import { ModuleState } from '@/components/module-state';
import { useI18n } from '@/i18n/config';
import type { DemoState } from '@/types';
import type { StateActions } from '@/components/ui';

type ChatEntry = {
  id: string;
  question: string;
  answer: string | null;
  sources: { text: string; source: string }[];
  error: string | null;
  demo: boolean;
  pending: boolean;
};

let entrySeq = 0;
function nextEntryId(): string {
  entrySeq += 1;
  return `chat-${entrySeq}`;
}

export function Copilot({ state, actions, notify, live }: {
  state: DemoState;
  actions?: StateActions;
  notify: (message: string) => void;
  live: boolean;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cancelRequested, setCancelRequested] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [entries, busy]);

  const localizedPrompts = useMemo(
    () => [t('copilot.prompt1'), t('copilot.prompt2'), t('copilot.prompt3')],
    [t],
  );

  const visiblePrompts = useMemo(
    () => localizedPrompts.filter((prompt) => prompt.toLowerCase().includes(query.toLowerCase())).slice(0, 3),
    [localizedPrompts, query],
  );

  const runDemo = (id: string) => {
    window.setTimeout(() => {
      setEntries((current) => current.map((entry) => (
        entry.id === id ? { ...entry, answer: t('copilot.demoAnswerText'), sources: [{ text: '', source: t('copilot.demoSourceLabel') }], pending: false } : entry
      )));
      setBusy(false);
      notify(t('copilot.demoToast'));
    }, 900);
  };

  const runLive = async (id: string, question: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await queryRag(question, controller.signal);
      const sources = (response.sources ?? []).map((source) => ({
        text: typeof source.text === 'string' ? source.text : '',
        source: typeof source.source === 'string' ? source.source : '',
      }));
      setEntries((current) => current.map((entry) => (
        entry.id === id ? { ...entry, answer: typeof response.answer === 'string' ? response.answer : '', sources, pending: false } : entry
      )));
      notify(t('copilot.liveToast'));
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') return;
      const message = caught instanceof ApiRequestError
        ? (caught.code === 'network' ? t('copilot.networkError') : caught.message)
        : t('copilot.unexpectedError');
      setEntries((current) => current.map((entry) => (entry.id === id ? { ...entry, error: message, pending: false } : entry)));
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = query.trim();
    if (!question || busy) return;
    const id = nextEntryId();
    setEntries((current) => [...current, { id, question, answer: null, sources: [], error: null, demo: !live, pending: true }]);
    setQuery('');
    setBusy(true);
    setCancelRequested(false);
    if (live) {
      void runLive(id, question);
    } else {
      runDemo(id);
    }
  };

  const cancelQuery = () => {
    abortRef.current?.abort();
    setCancelRequested(true);
    setBusy(false);
    setEntries((current) => current.map((entry) => (
      entry.pending ? { ...entry, pending: false, error: t('copilot.cancelledError') } : entry
    )));
  };

  const clearConversation = () => {
    abortRef.current?.abort();
    setEntries([]);
    setBusy(false);
    setCancelRequested(false);
  };

  const copyAnswer = (entry: ChatEntry) => {
    if (!entry.answer) return;
    navigator.clipboard?.writeText(entry.answer).then(() => {
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }).catch(() => notify(t('copilot.copyUnavailable')));
  };

  return (
    <Panel className="copilot-panel">
      <div className="panel-header copilot-header">
        <div className="panel-title-group">
          <div className="title-icon blue-icon"><Sparkles size={18} /></div>
          <div><h2>{t('copilot.title')}</h2><p>{t('copilot.subtitle')}</p></div>
        </div>
        <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? t('copilot.liveBadge') : t('copilot.demoBadge')}</span>
      </div>
      <ModuleState state={state} actions={actions}>
        <div className="chat-history" ref={listRef} aria-label={t('copilot.historyLabel')}>
          {entries.length === 0 && (
            <div className="chat-empty">
              <Sparkles size={18} />
              <span>{t('copilot.emptyPrompt')}</span>
            </div>
          )}
          {entries.map((entry) => (
            <div key={entry.id} className="chat-entry">
              <div className="user-message-row">
                <div className="user-message">{entry.question}</div>
              </div>
              <div className="assistant-row">
                <div className="assistant-avatar"><Bot size={17} /></div>
                <div className="assistant-answer">
                  {entry.pending && <div className="answer-loading"><LoaderCircle size={17} /> {live ? t('copilot.loadingLive') : t('copilot.loadingDemo')}</div>}
                  {entry.error && <div className="signin-error" role="alert">{entry.error}</div>}
                  {!entry.pending && !entry.error && entry.answer && (
                    <>
                      <p>{entry.answer}</p>
                      {entry.sources.length > 0 && (
                        <div className="source-line">
                          <FileCheck2 size={15} />
                          <strong>
                            {t('copilot.sourcesLabel', {
                              count: entry.sources.length,
                              unit: entry.sources.length === 1 ? t('copilot.documentSingular') : t('copilot.documentPlural'),
                            })}
                          </strong>
                        </div>
                      )}
                      {entry.sources.map((source, index) => <p key={index} className="source-quote">{source.source}</p>)}
                      {entry.sources.some((source) => source.text) && (
                        <details className="source-preview">
                          <summary>{t('copilot.sourcePreviews')}</summary>
                          {entry.sources.filter((source) => source.text).map((source, index) => <p key={index} className="source-quote">{source.text}</p>)}
                        </details>
                      )}
                      {entry.demo && <span className="demo-pill">{t('copilot.demoAnswerBadge')}</span>}
                      <div className="answer-actions">
                        <button onClick={() => copyAnswer(entry)} aria-label={t('copilot.copyAnswer')}>{copiedId === entry.id ? <Check size={16} /> : <Copy size={16} />}</button>
                        {!entry.demo && (
                          <>
                            <button onClick={() => notify(t('copilot.feedbackPositive'))} aria-label={t('copilot.helpfulResponse')}><ThumbsUp size={16} /></button>
                            <button onClick={() => notify(t('copilot.feedbackNegative'))} aria-label={t('copilot.unhelpfulResponse')}><ThumbsDown size={16} /></button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="prompt-area">
          <div className="prompt-toolbar">
            <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? t('copilot.liveBadge') : t('copilot.demoBadge')}</span>
            {entries.length > 0 && (
              <button className="text-link" onClick={clearConversation} aria-label={t('copilot.clearConversation')}><Trash2 size={13} /> {t('copilot.clearConversation')}</button>
            )}
          </div>
          {query && visiblePrompts.length > 0 && (
            <div className="prompt-suggestions">
              {visiblePrompts.map((prompt) => <button key={prompt} type="button" onClick={() => setQuery(prompt)}><History size={14} /> {prompt}</button>)}
            </div>
          )}
          <form className="prompt-form" onSubmit={handleSubmit}>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('copilot.inputPlaceholder')} aria-label={t('copilot.inputLabel')} />
            {busy
              ? <button type="button" onClick={cancelQuery} aria-label={cancelRequested ? t('copilot.cancelling') : t('copilot.cancelQuery')}><Square size={15} /></button>
              : <button type="submit" aria-label={t('copilot.sendQuestion')}><Send size={17} /></button>}
          </form>
          <div className="prompt-meta">
            <span><LockKeyhole size={12} /> {live ? t('copilot.metaLive') : t('copilot.metaDemo')}</span>
            <span><Search size={12} /> {t('copilot.metaEnter')}</span>
          </div>
        </div>
      </ModuleState>
    </Panel>
  );
}
