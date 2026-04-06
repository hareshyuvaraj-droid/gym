import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth, API } from '../context/AuthContext';

const QUICK_PROMPTS = [
  { icon: '👋', category: 'Beginner', text: "I'm brand new — where do I start?" },
  { icon: '😬', category: 'Recovery', text: "I'm really sore after my first workout. Is that normal?" },
  { icon: '🤷', category: 'Form',     text: "How do I know if I'm lifting with correct form?" },
  { icon: '🥩', category: 'Nutrition',text: "How much protein do I actually need?" },
  { icon: '📅', category: 'Planning', text: "How many days a week should I train as a beginner?" },
  { icon: '💪', category: 'Progress', text: "How do I know when to increase my weights?" },
  { icon: '😴', category: 'Recovery', text: "How important is sleep for muscle building?" },
  { icon: '🔥', category: 'Cardio',   text: "Should I do cardio while building muscle?" },
];

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '12px 16px' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: '50%',
          background: 'var(--accent)',
          animation: `coachPulse 1.2s ease-in-out ${i * 0.22}s infinite`,
        }} />
      ))}
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 14,
      animation: 'msgSlide 0.22s ease-out both',
    }}>
      {!isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--accent), #ff7033)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, marginRight: 9, marginTop: 3,
          boxShadow: '0 0 14px rgba(255,69,0,0.35)',
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '76%',
        padding: '12px 16px',
        borderRadius: isUser ? '18px 18px 5px 18px' : '18px 18px 18px 5px',
        background: isUser
          ? 'linear-gradient(135deg, var(--accent), #ff7033)'
          : 'var(--surface)',
        border: isUser ? 'none' : '1px solid var(--border)',
        color: 'var(--text)',
        fontSize: 14,
        lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
        boxShadow: isUser ? '0 3px 14px rgba(255,69,0,0.28)' : 'var(--shadow)',
      }}>
        {msg.content}
      </div>
      {isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--blue), #8ab5ff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, marginLeft: 9, marginTop: 3,
        }}>👤</div>
      )}
    </div>
  );
}

export default function AICoach() {
  const { user } = useAuth();
  const [workoutCtx, setWorkoutCtx] = useState(null);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `${user?.name?.split(' ')[0] || 'Hey'} — what do you need?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    Promise.all([
      API.get('/workouts/history?limit=3').catch(() => ({ data: { logs: [] } })),
      API.get('/workouts/next-session').catch(() => ({ data: null })),
      API.get('/progress/prs').catch(() => ({ data: [] })),
    ]).then(([histRes, nextRes, prsRes]) => {
      const recentLogs = histRes.data?.logs || [];
      setWorkoutCtx({ recentLogs, nextSession: nextRes.data, prs: prsRes.data || [] });
      if (recentLogs.length > 0) {
        const last = recentLogs[0];
        const daysSince = Math.floor((Date.now() - new Date(last.date)) / 86400000);
        const when = daysSince === 0 ? 'today' : daysSince === 1 ? 'yesterday' : `${daysSince}d ago`;
        const name = user?.name?.split(' ')[0] || '';
        setMessages([{ role: 'assistant', content: `${name ? name + ' — ' : ''}Last session: ${last.workoutName || 'Workout'} ${when}, ${last.duration || '?'} min. What do you need?` }]);
      }
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const buildSystemPrompt = useCallback(() => {
    const p = user;
    const profile = p ? `\nUser: ${p.name}, Level: ${p.fitnessLevel || 'unknown'}, Goal: ${p.fitnessGoal?.replace('_', ' ') || 'unknown'}, Weight: ${p.weight ? p.weight + 'kg' : '?'}, Height: ${p.height ? p.height + 'cm' : '?'}, Streak: ${p.streak || 0}d, Total workouts: ${p.totalWorkouts || 0}` : '';
    let workoutSection = '';
    if (workoutCtx) {
      const { recentLogs, nextSession, prs } = workoutCtx;
      if (recentLogs.length === 0) {
        workoutSection = '\nBrand new user — no workouts yet. Be extra encouraging and simple.';
      } else {
        const last = recentLogs[0];
        const lastDate = new Date(last.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const exList = (last.exercises || []).map(e => {
          const done = (e.sets || []).filter(s => s.completed && s.weight > 0);
          if (!done.length) return e.exerciseName;
          const best = done.reduce((a, b) => b.weight > a.weight ? b : a, done[0]);
          return `${e.exerciseName} (${best.weight}kg×${best.reps})`;
        }).join(', ');
        workoutSection += `\nLast workout (${lastDate}): ${last.workoutName || 'Workout'}, ${last.duration} min. ${exList}`;
        if (nextSession?.recoveryStatus) workoutSection += `\nRecovery: ${nextSession.recoveryStatus.label}`;
        if (nextSession?.suggestions?.length) {
          const progs = nextSession.suggestions.filter(s => s.action === 'increase').map(s => `${s.name}: ${s.from}→${s.to}kg`).join(', ');
          if (progs) workoutSection += `\nReady to progress: ${progs}`;
        }
      }
      if (prs.length > 0) workoutSection += `\nPRs: ${prs.slice(0, 4).map(p => `${p.exercise}: ${p.oneRepMax}kg 1RM`).join(', ')}`;
    }
    return `You are a warm, no-nonsense personal trainer helping people feel confident at the gym. You have deep expertise but make fitness feel simple and achievable.
${profile}${workoutSection}

Use real data about this user naturally — reference their workouts, weights, and progress as a trainer who's been watching them train would. If new, be extra encouraging.

Principles:
- Meet people where they are — no assumed knowledge
- Always explain jargon immediately (e.g. "progressive overload — just means adding a bit more weight each session")
- Celebrate wins without being patronising  
- Give SPECIFIC, actionable steps — never vague advice
- For pain/injury: recommend physio but give practical immediate guidance
- 3-5 paragraphs max; use **bold** for key points and numbered lists for technique
- Never make someone feel bad for not knowing something

If <5 total workouts: extra beginner-friendly mode.`;
  }, [user, workoutCtx]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: buildSystemPrompt(),
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text).join('') || "Sorry, something went wrong. Try again!";
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Having trouble connecting right now. Check your internet and try again 🔌" }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => setMessages([{ role: 'assistant', content: `Fresh start! 🧹 What do you want to work on, ${user?.name?.split(' ')[0] || 'champ'}?` }]);

  const categories = ['All', ...new Set(QUICK_PROMPTS.map(p => p.category))];
  const filteredPrompts = selectedCategory === 'All' ? QUICK_PROMPTS : QUICK_PROMPTS.filter(p => p.category === selectedCategory);

  return (
    <div className="page" style={{ maxWidth: 820, height: 'calc(100vh - 40px)', display: 'flex', flexDirection: 'column', paddingBottom: 0 }}>
      <style>{`
        @keyframes msgSlide { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform:none; } }
        @keyframes coachPulse { 0%,100% { opacity:0.3; transform:scale(0.7); } 50% { opacity:1; transform:scale(1); } }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexShrink: 0 }}>
        <div>
          <div className="page-title" style={{ fontSize: 30 }}>AI COACH</div>
          <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 2 }}>Powered by Claude · Personalised to your data</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={clearChat} className="btn btn-ghost btn-sm">🧹 Clear</button>
        </div>
      </div>

      {/* Quick prompts — shown only when conversation just started */}
      {messages.length === 1 && (
        <div style={{ flexShrink: 0, marginBottom: 14 }}>
          {/* Category filter */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)}
                className={`btn btn-sm ${selectedCategory === cat ? 'btn-secondary' : 'btn-ghost'}`}
                style={{ fontSize: 12, padding: '5px 12px' }}>
                {cat}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
            {filteredPrompts.map((p, i) => (
              <button key={i} onClick={() => sendMessage(p.text)} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px', cursor: 'pointer',
                color: 'var(--text2)', fontSize: 12, textAlign: 'left',
                transition: 'all 0.15s', lineHeight: 1.4, fontFamily: 'var(--font-body)',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text2)'; }}>
                <span style={{ marginRight: 7 }}>{p.icon}</span>{p.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat area */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '16px 4px',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 32px)',
        paddingTop: '32px',
      }}>
        {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 14 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--accent), #ff7033)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 15, marginRight: 9,
              boxShadow: '0 0 14px rgba(255,69,0,0.3)',
            }}>🤖</div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px 18px 18px 5px', minWidth: 66 }}>
              <TypingDots />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ flexShrink: 0, paddingTop: 10, paddingBottom: 16, background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
        <div style={{
          display: 'flex', gap: 10, alignItems: 'flex-end',
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '8px 8px 8px 14px', transition: 'border-color 0.2s',
        }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Ask your coach anything…"
            disabled={loading}
            rows={1}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text)', fontSize: 14, fontFamily: 'var(--font-body)',
              resize: 'none', lineHeight: 1.5, paddingTop: 5, paddingBottom: 5,
              minHeight: 30, maxHeight: 120,
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 38, height: 38, borderRadius: 10, border: 'none', flexShrink: 0,
              background: input.trim() && !loading ? 'var(--accent)' : 'var(--border)',
              color: 'white', cursor: input.trim() && !loading ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 17, transition: 'all 0.18s',
              boxShadow: input.trim() && !loading ? '0 2px 10px var(--accent-glow)' : 'none',
            }}>
            {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : '↑'}
          </button>
        </div>
        <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text3)', marginTop: 7 }}>
          Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}