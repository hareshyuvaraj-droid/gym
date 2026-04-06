import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const QUOTES = [
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Your body can stand almost anything. It's your mind you have to convince.", author: "Unknown" },
  { text: "Don't limit your challenges. Challenge your limits.", author: "Jerry Dunn" },
  { text: "Success is usually the culmination of controlling failure.", author: "Sylvester Stallone" },
  { text: "The pain you feel today is the strength you feel tomorrow.", author: "Unknown" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
];

function getTodayIsRest(program) {
  if (!program) return false;
  const dayOfWeek = new Date().getDay();
  const daysPerWeek = program.daysPerWeek || 3;
  const workoutDays = Array.from({ length: daysPerWeek }, (_, i) => Math.round((i * 7) / daysPerWeek + 1) % 7);
  return !workoutDays.includes(dayOfWeek);
}

function getNextWorkoutDay(program, history) {
  if (!program?.weeks?.length) return { weekNum: 1, dayNum: 1 };
  const done = new Set((history || []).filter(l => l.programId && String(l.programId) === String(program._id)).map(l => l.workoutName));
  for (const week of program.weeks) {
    for (const day of week.days || []) {
      if (day.isRest) continue;
      if (!done.has(day.name)) return { weekNum: week.weekNumber, dayNum: day.dayNumber };
    }
  }
  return { weekNum: 1, dayNum: 1 };
}

function DayBanner({ program, history }) {
  if (!program) return null;
  const isRest = getTodayIsRest(program);
  const { weekNum, dayNum } = getNextWorkoutDay(program, history);
  const workoutUrl = `/workout/${program._id}/${weekNum}/${dayNum}`;
  const last = history?.[0];

  if (isRest) {
    return (
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,230,118,0.1), rgba(0,230,118,0.03))',
        border: '1px solid rgba(0,230,118,0.28)',
        borderRadius: 14, padding: '20px 24px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 36 }}>😴</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--green)', marginBottom: 3 }}>Rest Day — Recovery in Progress</div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>Growth happens outside the gym. Prioritise sleep, protein, and hydration today.</div>
        </div>
        <Link to="/recovery" className="btn btn-sm" style={{ color: 'var(--green)', border: '1px solid rgba(0,230,118,0.3)', background: 'rgba(0,230,118,0.08)' }}>
          Recovery Tips →
        </Link>
      </div>
    );
  }
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(255,69,0,0.13), rgba(255,69,0,0.03))',
      border: '1px solid rgba(255,69,0,0.32)',
      borderRadius: 14, padding: '20px 24px', marginBottom: 20,
      display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 36 }}>🏋️</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent)', marginBottom: 3 }}>
          Training Day — Week {weekNum}, Day {dayNum}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text2)' }}>
          {last
            ? `Last: ${last.workoutName || 'Workout'} · ${new Date(last.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${last.duration || 0}min`
            : "No sessions yet — today's the day!"}
        </div>
      </div>
      <Link to={workoutUrl} className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
        ▶ Start Workout
      </Link>
    </div>
  );
}

// Quick hydration tracker — local state, resets each day
function HydrationTracker() {
  const today = new Date().toDateString();
  const storageKey = `hydration_${today}`;
  const [cups, setCups] = useState(() => parseInt(localStorage.getItem(storageKey) || '0'));
  const goal = 8;
  const pct = Math.min((cups / goal) * 100, 100);
  const colors = cups >= goal ? 'var(--green)' : cups >= 5 ? 'var(--blue)' : 'var(--text3)';

  const add = () => {
    const next = Math.min(cups + 1, 12);
    setCups(next);
    localStorage.setItem(storageKey, next);
  };
  const reset = () => { setCups(0); localStorage.setItem(storageKey, 0); };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>
          <span>💧 Hydration</span>
          <span style={{ color: colors, fontWeight: 700 }}>{cups}/{goal} cups</span>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div style={{ height: '100%', width: `${pct}%`, background: cups >= goal ? 'var(--green)' : 'var(--blue)', borderRadius: 4, transition: 'width 0.4s ease' }} />
        </div>
      </div>
      <button onClick={add} disabled={cups >= 12} className="btn btn-sm btn-secondary" style={{ flexShrink: 0 }}>+1</button>
      {cups > 0 && <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 12 }}>↺</button>}
    </div>
  );
}

// Motivational quote — changes daily
function DailyQuote() {
  const idx = new Date().getDate() % QUOTES.length;
  const q = QUOTES[idx];
  return (
    <div style={{
      padding: '14px 18px',
      background: 'linear-gradient(135deg, rgba(91,155,255,0.07), rgba(91,155,255,0.02))',
      border: '1px solid rgba(91,155,255,0.15)', borderRadius: 12,
    }}>
      <div style={{ fontSize: 13, color: 'var(--text2)', fontStyle: 'italic', lineHeight: 1.6, marginBottom: 4 }}>
        "{q.text}"
      </div>
      <div style={{ fontSize: 11, color: 'var(--text3)' }}>— {q.author}</div>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{
      background: 'var(--surface)', border: '2px dashed var(--border)',
      borderRadius: 16, padding: 40, textAlign: 'center', marginBottom: 20,
    }}>
      <div style={{ fontSize: 56, marginBottom: 14 }}>🚀</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Ready to start your journey?</h2>
      <p style={{ color: 'var(--text2)', marginBottom: 24, maxWidth: 360, margin: '0 auto 24px', lineHeight: 1.6, fontSize: 14 }}>
        Answer 3 quick questions and we'll build you the perfect program.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/onboarding" className="btn btn-primary btn-lg">🎯 Get My Program (2 min)</Link>
        <Link to="/programs" className="btn btn-ghost btn-lg">Browse Programs</Link>
      </div>
      <div style={{ marginTop: 20, fontSize: 13, color: 'var(--text3)' }}>
        Not sure? <Link to="/coach" style={{ color: 'var(--blue)', fontWeight: 600 }}>Ask the AI Coach →</Link>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/workouts/stats').catch(() => ({ data: null })),
      API.get('/workouts/history?limit=5').catch(() => ({ data: { logs: [] } })),
      user?.currentProgram ? API.get(`/programs/${user.currentProgram}`).catch(() => ({ data: null })) : Promise.resolve({ data: null }),
    ]).then(([statsRes, histRes, progRes]) => {
      setStats(statsRes.data);
      setHistory(histRes.data?.logs || []);
      setProgram(progRes.data);
    }).finally(() => setLoading(false));
  }, [user]);

  const goalLabels = { muscle_gain: 'Build Muscle', fat_loss: 'Lose Fat', strength: 'Get Stronger', endurance: 'Build Endurance', general_fitness: 'General Fitness' };
  const levelColors = { beginner: 'var(--green)', intermediate: 'var(--yellow)', advanced: 'var(--accent)' };
  const isNewUser = !user?.currentProgram && (user?.totalWorkouts || 0) === 0;
  const { weekNum, dayNum } = program ? getNextWorkoutDay(program, history) : {};

  if (loading) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  );

  return (
    <div className="page">
      {/* Header */}
      <div style={{ marginBottom: 22, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div className="page-title">DASHBOARD</div>
          <p style={{ color: 'var(--text2)', marginTop: 4, fontSize: 13 }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {user?.streak >= 3 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, background: 'rgba(255,69,0,0.12)', border: '1px solid rgba(255,69,0,0.25)' }}>
            <span style={{ fontSize: 18 }}>🔥</span>
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--accent)' }}>{user.streak} day streak</span>
          </div>
        )}
      </div>

      {isNewUser && <EmptyState />}
      {!isNewUser && <DayBanner program={program} history={history} />}

      {/* No program warning */}
      {!isNewUser && !program && (user?.totalWorkouts || 0) > 0 && (
        <div style={{ background: 'rgba(255,214,0,0.08)', border: '1px solid rgba(255,214,0,0.2)', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>⚠️</span>
          <span style={{ fontSize: 14, color: 'var(--text2)' }}>No active program. <Link to="/programs" style={{ color: 'var(--yellow)', fontWeight: 600 }}>Pick one →</Link></span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        {[
          { label: 'Streak', value: user?.streak || 0, icon: '🔥', color: 'var(--accent)' },
          { label: 'Workouts', value: user?.totalWorkouts || 0, icon: '💪', color: 'var(--blue)' },
          { label: 'XP Points', value: (user?.xp || 0).toLocaleString(), icon: '⚡', color: 'var(--yellow)' },
          { label: 'Avg Duration', value: `${stats?.avgDuration || 0}m`, icon: '⏱️', color: 'var(--green)' },
        ].map((s, i) => (
          <div key={s.label} className={`stat-card animate-in delay-${i + 1}`}>
            <div style={{ fontSize: 26, marginBottom: 8 }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Weekly chart */}
        <div className="card">
          <div className="section-title">Weekly Volume</div>
          {stats?.weeklyData?.length ? (
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={stats.weeklyData}>
                <XAxis dataKey="week" tick={{ fill: '#9090b4', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#1c1c2e', border: '1px solid #2d2d48', borderRadius: 10, color: '#eeeeff', fontSize: 12 }} />
                <Bar dataKey="workouts" fill="var(--accent)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 175, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', gap: 8 }}>
              <span style={{ fontSize: 32 }}>📊</span>
              <span style={{ fontSize: 13 }}>Complete your first workout!</span>
            </div>
          )}
        </div>

        {/* Current program */}
        <div className="card">
          <div className="section-title">Current Program</div>
          {program ? (
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>{program.name}</div>
              <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>{program.description?.slice(0, 90)}…</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <span className="badge badge-accent">{program.goal?.replace('_', ' ')}</span>
                <span className="badge badge-blue">{program.durationWeeks} weeks</span>
                <span className="badge badge-ghost">{program.daysPerWeek}×/week</span>
              </div>
              <Link to={`/workout/${program._id}/${weekNum}/${dayNum}`} className="btn btn-primary btn-full">▶ Today's Session</Link>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏋️</div>
              <p style={{ color: 'var(--text2)', marginBottom: 16, fontSize: 14 }}>No active program yet.</p>
              <Link to="/onboarding" className="btn btn-primary btn-full" style={{ marginBottom: 8 }}>🎯 Get Recommended</Link>
              <Link to="/programs" className="btn btn-ghost btn-full">Browse Programs</Link>
            </div>
          )}
        </div>
      </div>

      {/* AI Coach promo */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(91,155,255,0.1), rgba(91,155,255,0.03))',
        border: '1px solid rgba(91,155,255,0.25)',
        borderRadius: 14, padding: '18px 22px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap',
      }}>
        <div style={{
          width: 50, height: 50, borderRadius: '50%', flexShrink: 0,
          background: 'rgba(91,155,255,0.15)', border: '2px solid rgba(91,155,255,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
        }}>🤖</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>AI Coach — ask me anything</div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>Confused about an exercise? Sore? Not sure what to eat? Your trainer is always on.</div>
        </div>
        <Link to="/coach" className="btn btn-sm" style={{ background: 'rgba(91,155,255,0.14)', color: 'var(--blue)', border: '1px solid rgba(91,155,255,0.3)', whiteSpace: 'nowrap' }}>
          Ask Coach →
        </Link>
      </div>

      {/* Bottom grid */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Profile + hydration */}
        <div className="card">
          <div className="section-title">Quick Stats</div>
          {[
            { label: 'Goal',   value: goalLabels[user?.fitnessGoal] || 'Not set' },
            { label: 'Level',  value: user?.fitnessLevel || 'Not set', color: levelColors[user?.fitnessLevel] },
            { label: 'Weight', value: user?.weight ? `${user.weight} kg` : 'Not set' },
            { label: 'Height', value: user?.height ? `${user.height} cm` : 'Not set' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text2)', fontSize: 13 }}>{item.label}</span>
              <span style={{ fontWeight: 600, color: item.color || 'var(--text)', textTransform: 'capitalize', fontSize: 14 }}>{item.value}</span>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <HydrationTracker />
          </div>
          <Link to="/profile" className="btn btn-ghost btn-full" style={{ marginTop: 16, fontSize: 13 }}>Edit Profile</Link>
        </div>

        {/* Recent workouts */}
        <div className="card">
          <div className="section-title">Recent Workouts</div>
          {history.length ? history.slice(0, 5).map(log => (
            <div key={log._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{log.workoutName || 'Workout'}</div>
                <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>
                  {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {log.duration || 0} min
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--green)', fontWeight: 700, fontSize: 14 }}>{(log.totalVolume || 0).toLocaleString()} kg</div>
                <div style={{ color: 'var(--text3)', fontSize: 11 }}>volume</div>
              </div>
            </div>
          )) : (
            <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🏋️</div>
              <div style={{ marginBottom: 12, fontSize: 13 }}>No workouts logged yet.</div>
              {program
                ? <Link to={`/workout/${program._id}/1/1`} className="btn btn-primary btn-sm">Start First Session</Link>
                : <Link to="/onboarding" className="btn btn-primary btn-sm">Get Started</Link>
              }
            </div>
          )}
        </div>
      </div>

      {/* Daily quote */}
      <DailyQuote />
    </div>
  );
}
