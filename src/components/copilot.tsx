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
import { demoPrompts } from '@/data/demo';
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

const DEMO_ANSWER = 'Kooshk AI Intelligence provides a unified platform for enterprise knowledge, business intelligence, and IT operations, with source-grounded answers from your indexed documents.';

export function Copilot({ state, actions, notify, live }: {
  state: DemoState;
  actions?: StateActions;
  notify: (message: string) => void;
  live: boolean;
}) {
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

  const visiblePrompts = useMemo(
    () => demoPrompts.filter((prompt) => prompt.toLowerCase().includes(query.toLowerCase())).slice(0, 3),
    [query],
  );

  const runDemo = (id: string) => {
    window.setTimeout(() => {
      setEntries((current) => current.map((entry) => (
        entry.id === id ? { ...entry, answer: DEMO_ANSWER, sources: [{ text: '', source: 'Demo knowledge base (sample)' }], pending: false } : entry
      )));
      setBusy(false);
      notify('Demo answer shown — not a live backend response');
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
      notify('Answer received from the connected RAG endpoint');
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') return;
      const message = caught instanceof ApiRequestError
        ? (caught.code === 'network' ? 'The RAG endpoint could not be reached. Check your connection and try again.' : caught.message)
        : 'The query could not be completed for an unexpected reason.';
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
      entry.pending ? { ...entry, pending: false, error: 'Query cancelled before a response arrived.' } : entry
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
    }).catch(() => notify('Copy is unavailable in this browser'));
  };

  return (
    <Panel className="copilot-panel">
      <div className="panel-header copilot-header">
        <div className="panel-title-group">
          <div className="title-icon blue-icon"><Sparkles size={18} /></div>
          <div><h2>AI Copilot</h2><p>Ask anything about your organization&apos;s knowledge and data.</p></div>
        </div>
        <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? 'Live · /query' : 'Demo · simulated'}</span>
      </div>
      <ModuleState state={state} actions={actions}>
        <div className="chat-history" ref={listRef} aria-label="Conversation history">
          {entries.length === 0 && (
            <div className="chat-empty">
              <Sparkles size={18} />
              <span>Start with a suggested question below, or ask your own.</span>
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
                  {entry.pending && <div className="answer-loading"><LoaderCircle size={17} /> {live ? 'Querying the RAG endpoint…' : 'Reviewing indexed workspace sources…'}</div>}
                  {entry.error && <div className="signin-error" role="alert">{entry.error}</div>}
                  {!entry.pending && !entry.error && entry.answer && (
                    <>
                      <p>{entry.answer}</p>
                      {entry.sources.length > 0 && (
                        <div className="source-line">
                          <FileCheck2 size={15} />
                          <strong>Sources: {entry.sources.length} {entry.sources.length === 1 ? 'document' : 'documents'}</strong>
                        </div>
                      )}
                      {entry.sources.map((source, index) => <p key={index} className="source-quote">{source.source}</p>)}
                      {entry.sources.some((source) => source.text) && (
                        <details className="source-preview">
                          <summary>Source previews</summary>
                          {entry.sources.filter((source) => source.text).map((source, index) => <p key={index} className="source-quote">{source.text}</p>)}
                        </details>
                      )}
                      {entry.demo && <span className="demo-pill">Demo answer — not live</span>}
                      <div className="answer-actions">
                        <button onClick={() => copyAnswer(entry)} aria-label="Copy answer">{copiedId === entry.id ? <Check size={16} /> : <Copy size={16} />}</button>
                        {!entry.demo && <><button onClick={() => notify('Thanks for the feedback')} aria-label="Helpful response"><ThumbsUp size={16} /></button><button onClick={() => notify('Feedback noted')} aria-label="Unhelpful response"><ThumbsDown size={16} /></button></>}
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
            <span className={`mode-pill ${live ? 'live' : 'demo'}`}>{live ? 'Live · /query' : 'Demo · simulated'}</span>
            {entries.length > 0 && (
              <button className="text-link" onClick={clearConversation} aria-label="Clear conversation"><Trash2 size={13} /> Clear conversation</button>
            )}
          </div>
          {query && visiblePrompts.length > 0 && (
            <div className="prompt-suggestions">
              {visiblePrompts.map((prompt) => <button key={prompt} onClick={() => setQuery(prompt)}><History size={14} /> {prompt}</button>)}
            </div>
          )}
          <form className="prompt-form" onSubmit={handleSubmit}>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ask a question…" aria-label="Ask the AI Copilot" />
            {busy
              ? <button type="button" onClick={cancelQuery} aria-label={cancelRequested ? 'Cancelling…' : 'Cancel query'}><Square size={15} /></button>
              : <button type="submit" aria-label="Send question"><Send size={17} /></button>}
          </form>
          <div className="prompt-meta">
            <span><LockKeyhole size={12} /> {live ? 'Queries go to the configured backend' : 'Demo mode — nothing is sent anywhere'}</span>
            <span><Search size={12} /> Press Enter to send</span>
          </div>
        </div>
      </ModuleState>
    </Panel>
  );
}
