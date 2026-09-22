import React, { useState } from 'react';
import { Bot, Send, X, Sparkles, BookOpen, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';
import { askLMCopilot } from '../services/api';

function FormattedInline({ text }) {
  if (!text) return null;
  const parts = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push({ type: 'bold', content: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push({ type: 'italic', content: token.slice(1, -1) });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push({ type: 'code', content: token.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return (
    <>
      {parts.map((p, idx) => {
        if (p.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-amber-300">
              {p.content}
            </strong>
          );
        }
        if (p.type === 'italic') {
          return (
            <em key={idx} className="italic text-slate-300">
              {p.content}
            </em>
          );
        }
        if (p.type === 'code') {
          return (
            <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700/60 font-mono text-[11px] text-amber-200">
              {p.content}
            </code>
          );
        }
        return <span key={idx}>{p.content}</span>;
      })}
    </>
  );
}

function FormattedMessage({ text }) {
  if (!text) return null;

  // Pre-normalize inline list formats into distinct newlines
  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/([^\n])\s+-\s+\*\*/g, '$1\n- **')
    .replace(/([^\n])\s+-\s+/g, '$1\n- ')
    .replace(/([^\n])\s+•\s+/g, '$1\n• ')
    .replace(/([^\n])\s+(\d+)\.\s+\*\*/g, '$1\n$2. **');

  const rawLines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  const blocks = [];
  let currentGroup = null;

  for (const line of rawLines) {
    const isBullet = line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ');
    const numberedMatch = line.match(/^(\d+)\.\s+(.*)/);

    if (isBullet) {
      const content = line.replace(/^([-*•])\s+/, '');
      if (!currentGroup || currentGroup.type !== 'bullet') {
        currentGroup = { type: 'bullet', items: [] };
        blocks.push(currentGroup);
      }
      currentGroup.items.push(content);
    } else if (numberedMatch) {
      const num = numberedMatch[1];
      const content = numberedMatch[2];
      if (!currentGroup || currentGroup.type !== 'numbered') {
        currentGroup = { type: 'numbered', items: [] };
        blocks.push(currentGroup);
      }
      currentGroup.items.push({ num, content });
    } else {
      currentGroup = null;
      if (line.startsWith('### ') || line.startsWith('## ')) {
        blocks.push({ type: 'heading', content: line.replace(/^#+\s*/, '') });
      } else if (line.startsWith('**') && line.endsWith('**') && line.length < 60) {
        blocks.push({ type: 'heading', content: line.slice(2, -2) });
      } else {
        blocks.push({ type: 'paragraph', content: line });
      }
    }
  }

  return (
    <div className="space-y-2">
      {blocks.map((block, bIdx) => {
        if (block.type === 'heading') {
          return (
            <h4 key={bIdx} className="font-bold text-amber-300 text-xs mt-2.5 mb-1 flex items-center gap-1.5">
              <span className="w-1 h-3 rounded-full bg-amber-400 shrink-0" />
              <span>{block.content}</span>
            </h4>
          );
        }

        if (block.type === 'bullet') {
          return (
            <ul key={bIdx} className="space-y-1.5 my-2 pl-0.5">
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2.5 text-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0 shadow-[0_0_6px_rgba(251,191,36,0.6)]" />
                  <div className="flex-1 leading-relaxed text-xs">
                    <FormattedInline text={item} />
                  </div>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'numbered') {
          return (
            <ol key={bIdx} className="space-y-1.5 my-2 pl-0.5">
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2.5 text-slate-200">
                  <span className="w-4 h-4 rounded-md bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {item.num}
                  </span>
                  <div className="flex-1 leading-relaxed text-xs">
                    <FormattedInline text={item.content} />
                  </div>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="leading-relaxed text-slate-200 text-xs">
            <FormattedInline text={block.content} />
          </p>
        );
      })}
    </div>
  );
}

export default function LMCopilotModal({ isOpen, onClose, currentInspectionId }) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi! I can help with questions about the Legal Metrology Act, packaging rules, penalties, and compliance. What would you like to know?",
      suggestedActions: [
        "Is unit sale price required for 250g food?",
        "What's the penalty under Section 39?",
        "Rules for imported goods country of origin?"
      ]
    }
  ]);

  if (!isOpen) return null;

  const handleSend = async (textToSend) => {
    const q = textToSend || query;
    if (!q.trim() || isLoading) return;

    const userMsg = { sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    try {
      const res = await askLMCopilot(q, currentInspectionId);
      const botMsg = {
        sender: 'bot',
        text: res.answer,
        rules: res.relevant_rules,
        suggestedActions: res.suggested_actions
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: "Sorry, something went wrong. Please try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/70 backdrop-blur-sm p-4 sm:p-6 animate-fadeIn">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-indigo-900/60 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Ask about Legal Metrology
              </h3>
              <p className="text-[11px] text-slate-400">LM Act 2009 & Rules 2011</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-md'
                    : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-none shadow'
                }`}
              >
                {m.sender === 'bot' && (
                  <div className="flex items-center gap-1.5 font-bold text-indigo-400 mb-2 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" /> Legal Metrology Assistant
                  </div>
                )}
                {m.sender === 'user' ? (
                  <p>{m.text}</p>
                ) : (
                  <FormattedMessage text={m.text} />
                )}

                {/* Relevant Rules Badge */}
                {m.rules && m.rules.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex flex-wrap gap-1">
                    {m.rules.map((r, rIdx) => (
                      <span
                        key={rIdx}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900/80 text-amber-300 border border-amber-500/30 flex items-center gap-1"
                      >
                        <BookOpen className="w-2.5 h-2.5" /> {r}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggested Follow-up Actions */}
              {m.suggestedActions && (
                <div className="mt-2.5 space-y-1.5 w-full">
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Try asking:</p>
                  <div className="flex flex-col gap-1">
                    {m.suggestedActions.map((action, aIdx) => (
                      <button
                        key={aIdx}
                        onClick={() => handleSend(action)}
                        className="text-left text-xs px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 text-indigo-300 hover:bg-slate-800 hover:border-indigo-500 transition flex items-center justify-between group"
                      >
                        <span>{action}</span>
                        <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-indigo-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-indigo-400 bg-slate-800/50 p-3 rounded-xl border border-slate-700/40 w-fit animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin" /> Thinking...
            </div>
          )}
        </div>

        {/* Input Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your question..."
            className="flex-1 bg-slate-900 border border-slate-700/70 text-white placeholder-slate-500 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !query.trim()}
            className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white shadow-lg transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
