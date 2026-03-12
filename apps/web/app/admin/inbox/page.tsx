'use client';

import { useState } from 'react';

type Thread = {
  id: string;
  title: string;
  messages: Array<{ id: string; author: 'guest' | 'admin'; text: string; createdAt: string }>;
};

const INITIAL_THREADS: Thread[] = [
  {
    id: 'thread_1',
    title: 'Wedding uploads - guest question',
    messages: [
      { id: 'm1', author: 'guest', text: 'Can we extend upload time by one week?', createdAt: '2026-03-05T09:30:00.000Z' },
      { id: 'm2', author: 'admin', text: 'Yes, we can extend from Event Detail > Expiry.', createdAt: '2026-03-05T10:00:00.000Z' }
    ]
  },
  {
    id: 'thread_2',
    title: 'Birthday gallery moderation',
    messages: [{ id: 'm3', author: 'guest', text: 'A photo failed upload twice.', createdAt: '2026-03-04T11:20:00.000Z' }]
  }
];

export default function AdminInboxPage() {
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0]?.id ?? '');
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((thread) => thread.id === activeThreadId);

  function sendReply() {
    if (!activeThread || !draft.trim()) return;

    setThreads((previous) =>
      previous.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: `msg_${Date.now()}`,
                  author: 'admin',
                  text: draft.trim(),
                  createdAt: new Date().toISOString()
                }
              ]
            }
          : thread
      )
    );
    setDraft('');
  }

  return (
    <section className="stack">
      <div className="card admin-page-hero">
        <div>
          <h1>Inbox</h1>
          <p className="muted">Basic event/customer message threads for operations.</p>
        </div>
      </div>

      <div className="inbox-layout">
        <aside className="card stack inbox-thread-list">
          {threads.map((thread) => (
            <button
              className={`thread-item ${thread.id === activeThreadId ? 'active' : ''}`}
              key={thread.id}
              onClick={() => setActiveThreadId(thread.id)}
              type="button"
            >
              {thread.title}
            </button>
          ))}
        </aside>

        <section className="card stack inbox-thread-view">
          <h3 style={{ margin: 0 }}>{activeThread?.title ?? 'Thread'}</h3>
          <div className="stack">
            {activeThread?.messages.map((message) => (
              <article className={`message-bubble ${message.author}`} key={message.id}>
                <p style={{ margin: 0 }}>{message.text}</p>
                <small className="muted">{new Date(message.createdAt).toLocaleString()}</small>
              </article>
            ))}
          </div>
          <div className="row">
            <input className="input" onChange={(event) => setDraft(event.target.value)} placeholder="Reply..." value={draft} />
            <button className="button" onClick={sendReply} type="button">
              Send
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}
