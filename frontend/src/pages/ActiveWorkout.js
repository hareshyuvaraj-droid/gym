import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SET_TYPES = {
  normal:  { label: 'Normal',  short: 'N', color: 'var(--text2)',  bg: 'var(--border)',                tip: 'A regular working set' },
  warmup:  { label: 'Warm-up', short: 'W', color: 'var(--blue)',   bg: 'rgba(91,155,255,0.15)',        tip: "Lighter set to prep the muscle — doesn't count toward volume" },
  drop:    { label: 'Drop',    short: 'D', color: 'var(--yellow)', bg: 'rgba(255,214,0,0.15)',         tip: 'Reduce weight immediately and keep going' },
  failure: { label: 'Failure', short: 'F', color: 'var(--accent)', bg: 'rgba(255,69,0,0.15)',          tip: 'Push until you physically cannot do another rep' },
};

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function SetTypePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = SET_TYPES[value] || SET_TYPES.normal;

  useEffect(() => {
    if (!open) return;
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} title={current.tip} style={{
        width: 30, height: 30, border: 'none', borderRadius: 6, cursor: 'pointer',
        background: current.bg, color: current.color,
        fontWeight: 800, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s',
      }}>{current.short}</button>
      {open && (
        <div style={{
          position: 'absolute', top: 34, left: 0, zIndex: 50,
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 10, overflow: 'hidden', minWidth: 130,
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        }}>
          {Object.entries(SET_TYPES).map(([key, t]) => (
            <button key={key} onClick={() => { onChange(key); setOpen(false); }} style={{
              width: '100%', padding: '8px 12px', border: 'none',
              background: value === key ? t.bg : 'transparent',
              color: value === key ? t.color : 'var(--text2)',
              cursor: 'pointer', textAlign: 'left', fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.1s',
              fontFamily: 'var(--font-body)',
            }}>
              <span style={{ fontWeight: 800, color: t.color, minWidth: 14 }}>{t.short}</span>
              {t.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// SVG ring rest timer
function RestTimerRing({ seconds, total }) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  const progress = total > 0 ? seconds / total : 0;
  const offset = circ * (1 - progress);
  const isLow = seconds <= 10;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        <circle cx={60} cy={60} r={r} fill="none" stroke="var(--border)" strokeWidth={7} />
        <circle cx={60} cy={60} r={r} fill="none"
          stroke={isLow ? 'var(--accent)' : 'var(--green)'}
          strokeWidth={7} strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '60px 60px', transition: 'stroke-dashoffset 1s linear' }}
        />
        <text x={60} y={54} textAnchor="middle" fill={isLow ? 'var(--accent)' : 'var(--text)'} fontSize={20} fontFamily="var(--font-display)" letterSpacing={1}>{formatTime(seconds)}</text>
        <text x={60} y={72} textAnchor="middle" fill="var(--text3)" fontSize={10} fontFamily="var(--font-body)">REST</text>
      </svg>
    </div>
  );
}

function getRestLabel(seconds) {
  if (seconds <= 45) return { label: `${seconds}s`, note: 'Short rest — keep the energy up' };
  if (seconds <= 75) return { label: `${seconds}s`, note: 'Normal rest — catch your breath' };
  if (seconds <= 120) return { label: `${seconds}s`, note: 'Standard rest — this is completely normal' };
  return { label: `${Math.floor(seconds / 60)}m ${seconds % 60}s`, note: 'Longer rest — heavier exercises need this' };
}

function getProgressionSuggestion(history, exerciseName) {
  if (!history?.length) return null;
  for (const log of history) {
    const ex = log.exercises?.find(e => e.exerciseName?.toLowerCase() === exerciseName?.toLowerCase());
    if (ex?.sets?.length > 0) {
      const completed = ex.sets.filter(s => s.completed && s.weight > 0 && s.reps > 0);
      if (!completed.length) continue;
      const lastWeight = completed[completed.length - 1].weight;
      const avgReps = completed.reduce((s, x) => s + x.reps, 0) / completed.length;
      const date = new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      let suggestedWeight = lastWeight, reasoning = '';
      if (avgReps >= 12) {
        const inc = lastWeight >= 60 ? 2.5 : 1.25;
        suggestedWeight = lastWeight + inc;
        reasoning = `You hit ${Math.round(avgReps)} reps last time — time to go a bit heavier!`;
      } else if (avgReps >= 8) {
        reasoning = `Same weight — aim for more reps this time (got ${Math.round(avgReps)} last time)`;
      } else {
        reasoning = `${Math.round(avgReps)} reps last time — stay here and refine your form`;
      }
      return { lastWeight, lastReps: Math.round(avgReps), suggestedWeight, reasoning, date };
    }
  }
  return null;
}

function ProgressionBadge({ suggestion }) {
  if (!suggestion) return null;
  const isIncrease = suggestion.suggestedWeight > suggestion.lastWeight;
  return (
    <div style={{
      background: isIncrease ? 'rgba(0,230,118,0.07)' : 'rgba(91,155,255,0.07)',
      border: `1px solid ${isIncrease ? 'rgba(0,230,118,0.25)' : 'rgba(91,155,255,0.25)'}`,
      borderRadius: 8, padding: '8px 12px', marginBottom: 10,
      display: 'flex', gap: 10, alignItems: 'flex-start',
    }}>
      <span style={{ fontSize: 16, marginTop: 1 }}>{isIncrease ? '📈' : '🎯'}</span>
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: isIncrease ? 'var(--green)' : 'var(--blue)', marginBottom: 2 }}>
          {isIncrease ? `Try ${suggestion.suggestedWeight}kg today` : `Stay at ${suggestion.lastWeight}kg`}
          <span style={{ color: 'var(--text3)', fontWeight: 400, marginLeft: 8 }}>
            Last ({suggestion.date}): {suggestion.lastWeight}kg × {suggestion.lastReps} reps
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text2)' }}>{suggestion.reasoning}</div>
      </div>
    </div>
  );
}

function ExerciseTips({ tips, exerciseName }) {
  const [open, setOpen] = useState(false);
  const [gifUrl, setGifUrl] = useState(null);
  const [gifLoading, setGifLoading] = useState(false);

  const loadGif = async () => {
    if (gifUrl || gifLoading || !exerciseName) return;
    setGifLoading(true);
    try {
      const query = encodeURIComponent(exerciseName.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim());
      const wger = await fetch(`https://wger.de/api/v2/exercise/search/?term=${query}&language=english&format=json`);
      if (wger.ok) {
        const wData = await wger.json();
        const match = wData.suggestions?.[0];
        if (match?.data?.base_id) {
          const imgRes = await fetch(`https://wger.de/api/v2/exerciseimage/?exercise_base=${match.data.base_id}&format=json`);
          if (imgRes.ok) {
            const imgData = await imgRes.json();
            const gif = imgData.results?.find(r => r.image?.endsWith('.gif'));
            if (gif?.image) { setGifUrl(gif.image); return; }
            const img = imgData.results?.[0]?.image;
            if (img) { setGifUrl(img); return; }
          }
        }
      }
    } catch (_) {}
    finally { setGifLoading(false); }
  };

  if (!tips?.length) return null;
  return (
    <div style={{ marginBottom: 10 }}>
      <button onClick={() => { setOpen(o => !o); if (!open) loadGif(); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--blue)', fontSize: 12, fontWeight: 600, padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--font-body)' }}>
        {open ? '▾' : '▸'} How to do this correctly
      </button>
      {open && (
        <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px', marginTop: 8 }}>
          {gifLoading && (
            <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 12, gap: 8 }}>
              <div className="spinner" style={{ width: 14, height: 14 }} /> Loading demo…
            </div>
          )}
          {gifUrl && !gifLoading && (
            <div style={{ marginBottom: 10, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', textAlign: 'center' }}>
              <img src={gifUrl} alt={`${exerciseName} demo`} style={{ maxHeight: 150, maxWidth: '100%', objectFit: 'contain', background: '#fff', borderRadius: 8 }} />
              <div style={{ fontSize: 10, color: 'var(--text3)', padding: '3px 0' }}>Form demo</div>
            </div>
          )}
          {tips.map((t, i) => (
            <div key={i} style={{ fontSize: 12, color: 'var(--text2)', marginBottom: i < tips.length - 1 ? 5 : 0, lineHeight: 1.5 }}>✓ {t}</div>
          ))}
          {!gifUrl && !gifLoading && (
            <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exerciseName + ' proper form')}`}
              target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8, fontSize: 12, color: 'var(--blue)', textDecoration: 'none' }}>
              🎬 Watch on YouTube →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function ActiveWorkout() {
  const { programId, weekNum, dayNum } = useParams();
  const navigate = useNavigate();
  const [program, setProgram] = useState(null);
  const [workoutDay, setWorkoutDay] = useState(null);
  const [sets, setSets] = useState({});
  const [notes, setNotes] = useState({});
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [restTimer, setRestTimer] = useState(null);
  const [restTotal, setRestTotal] = useState(0);
  const [restTick, setRestTick] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [phase, setPhase] = useState('workout');
  const [progressionMap, setProgressionMap] = useState({});
  const [isFirstTimer, setIsFirstTimer] = useState(false);
  const intervalRef = useRef(null);
  const restRef = useRef(null);

  useEffect(() => {
    Promise.all([
      API.get(`/programs/${programId}`),
      API.get('/workouts/history?limit=20'),
    ]).then(([programRes, historyRes]) => {
      const p = programRes.data;
      setProgram(p);
      const week = p.weeks?.find(w => w.weekNumber === +weekNum) || p.weeks?.[0];
      const day = week?.days?.find(d => d.dayNumber === +dayNum) || week?.days?.[0];
      setWorkoutDay(day);

      const logs = historyRes.data.logs || [];
      setIsFirstTimer(logs.length === 0);

      const progressions = {};
      day?.exercises?.forEach(ex => { progressions[ex.id] = getProgressionSuggestion(logs, ex.name); });
      setProgressionMap(progressions);

      const initSets = {};
      day?.exercises?.forEach(ex => {
        const suggestion = progressions[ex.id];
        const prefillWeight = suggestion?.suggestedWeight?.toString() || '';
        initSets[ex.id] = Array.from({ length: ex.sets || 3 }, (_, i) => ({
          reps: '', weight: prefillWeight, done: false, type: i === 0 ? 'warmup' : 'normal',
        }));
      });
      setSets(initSets);
    }).catch(() => toast.error('Failed to load workout'));
  }, [programId, weekNum, dayNum]);

  useEffect(() => {
    intervalRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(intervalRef.current);
  }, [startTime]);

  const startRest = useCallback((seconds) => {
    setRestTimer(seconds);
    setRestTotal(seconds);
    setRestTick(seconds);
    if (restRef.current) clearInterval(restRef.current);
    restRef.current = setInterval(() => {
      setRestTick(t => {
        if (t <= 1) {
          clearInterval(restRef.current);
          setRestTimer(null);
          toast('✅ Rest done! Next set.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  const toggleSet = (exId, setIdx) => {
    setSets(prev => {
      const updated = { ...prev, [exId]: [...prev[exId]] };
      const newDone = !updated[exId][setIdx].done;
      updated[exId][setIdx] = { ...updated[exId][setIdx], done: newDone };
      if (newDone) {
        const ex = workoutDay?.exercises?.find(e => e.id === exId);
        if (ex?.rest) startRest(ex.rest);
      }
      return updated;
    });
  };

  const updateSet = (exId, setIdx, field, value) => {
    setSets(prev => {
      const updated = { ...prev, [exId]: [...prev[exId]] };
      if (field === 'weight') {
        updated[exId] = updated[exId].map((s, i) => i >= setIdx && !s.done ? { ...s, weight: value } : s);
      } else {
        updated[exId][setIdx] = { ...updated[exId][setIdx], [field]: value };
      }
      return updated;
    });
  };

  const updateSetType = (exId, setIdx, newType) => {
    setSets(prev => ({ ...prev, [exId]: prev[exId].map((s, i) => i === setIdx ? { ...s, type: newType } : s) }));
  };

  const addSet = (exId) => {
    setSets(prev => ({
      ...prev,
      [exId]: [...prev[exId], { reps: '', weight: prev[exId].at(-1)?.weight || '', done: false, type: 'normal' }],
    }));
  };

  const removeSet = (exId, setIdx) => {
    setSets(prev => ({ ...prev, [exId]: prev[exId].filter((_, i) => i !== setIdx) }));
  };

  const completeWorkout = async () => {
    setCompleting(true);
    try {
      const exercises = workoutDay.exercises.map(ex => ({
        exerciseName: ex.name,
        exerciseId: ex.id,
        notes: notes[ex.id] || '',
        sets: (sets[ex.id] || []).map(s => ({
          reps: +s.reps || 0, weight: +s.weight || 0,
          completed: s.done, setType: s.type || 'normal',
          targetReps: ex.reps || null,
        })),
      }));

      const duration = Math.max(1, Math.round(elapsed / 60));
      const totalVolume = exercises.reduce((sum, ex) =>
        sum + ex.sets.filter(s => s.setType !== 'warmup').reduce((s2, s) => s2 + (s.reps * s.weight), 0), 0);
      const caloriesBurned = Math.round(duration * 7.5);

      await API.post('/workouts/log', {
        workoutName: workoutDay.name,
        programId, exercises, duration, totalVolume, caloriesBurned, mood: 'great',
      });

      const setsCompleted = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0);
      const xpEarned = Math.round(duration * 2 + setsCompleted * 5);

      let totalWorkouts = 1;
      try { const stats = await API.get('/workouts/stats'); totalWorkouts = stats.data?.totalWorkouts || 1; } catch (_) {}

      navigate('/workout-complete', {
        state: { workoutName: workoutDay.name, duration, totalVolume, setsCompleted, xpEarned, newStreak: 1, prs: [], totalWorkouts },
      });
    } catch { toast.error('Failed to save workout'); }
    finally { setCompleting(false); }
  };

  if (!workoutDay) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (workoutDay.isRest) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 72, marginBottom: 20 }}>😴</div>
      <div className="page-title">REST DAY</div>
      <p style={{ color: 'var(--text2)', margin: '14px 0 28px', lineHeight: 1.6 }}>{workoutDay.focus}<br />Recovery is where the gains happen.</p>
      <button className="btn btn-primary btn-lg" onClick={() => navigate('/')}>← Back to Home</button>
    </div>
  );

  const allSets = Object.values(sets).flat();
  const doneSets = allSets.filter(s => s.done).length;
  const progress = allSets.length ? doneSets / allSets.length : 0;

  return (
    <div className="page" style={{ maxWidth: 800 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div className="page-title" style={{ fontSize: 30 }}>{workoutDay.name}</div>
          <p style={{ color: 'var(--text2)', marginTop: 3, fontSize: 13 }}>
            {workoutDay.focus}
            {workoutDay.estimatedDuration && (
              <> · <strong style={{ color: 'var(--text)' }}>~{workoutDay.estimatedDuration} min</strong></>
            )}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, color: 'var(--accent)', lineHeight: 1 }}>{formatTime(elapsed)}</div>
          <div style={{ color: 'var(--text3)', fontSize: 11, marginTop: 2 }}>elapsed</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card" style={{ marginBottom: 16, padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>Progress</span>
          <span style={{ fontWeight: 700, color: doneSets === allSets.length && allSets.length > 0 ? 'var(--green)' : 'var(--text)', fontSize: 14 }}>
            {doneSets}/{allSets.length} sets
            {doneSets > 0 && doneSets < allSets.length && <span style={{ color: 'var(--text3)', fontWeight: 400, fontSize: 12, marginLeft: 6 }}>— keep going!</span>}
            {doneSets === allSets.length && allSets.length > 0 && <span style={{ color: 'var(--green)', fontSize: 12, marginLeft: 6 }}>— all done! 🎉</span>}
          </span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-bar-fill" style={{ width: `${progress * 100}%`, background: progress >= 1 ? 'var(--green)' : undefined }} />
        </div>
      </div>

      {/* Rest Timer */}
      {restTimer !== null && (
        <div className="card animate-scale" style={{
          marginBottom: 16, background: 'rgba(255,69,0,0.05)',
          border: '1px solid rgba(255,69,0,0.3)', padding: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10,
        }}>
          <RestTimerRing seconds={restTick} total={restTotal} />
          <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center' }}>
            {getRestLabel(restTick).note}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => { clearInterval(restRef.current); setRestTimer(null); }}>
            Skip Rest
          </button>
        </div>
      )}

      {/* Phase tabs */}
      <div className="tab-bar" style={{ marginBottom: 18 }}>
        {[
          { key: 'warmup',   label: '🔥 Warm Up' },
          { key: 'workout',  label: '💪 Workout' },
          { key: 'cooldown', label: '🧘 Cool Down' },
        ].map(p => (
          <button key={p.key} className={`tab-btn ${phase === p.key ? 'active' : ''}`} onClick={() => setPhase(p.key)}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Warmup */}
      {phase === 'warmup' && (
        <div className="card animate-in" style={{ marginBottom: 16 }}>
          <div className="section-title">🔥 Warm Up First</div>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.6 }}>
            Never skip this — warming up reduces injury risk and improves performance.
          </p>
          {workoutDay.warmup?.map((item, i) => (
            <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: 'var(--text3)', fontSize: 12, minWidth: 18 }}>{i + 1}.</span>
              {item}
            </div>
          ))}
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setPhase('workout')}>
            ✓ Done — Start Workout
          </button>
        </div>
      )}

      {/* Main exercises */}
      {phase === 'workout' && workoutDay.exercises?.map((ex, exIdx) => {
        const muscleTargets = ex.muscleGroups?.join(', ');
        return (
          <div key={ex.id} className={`card animate-in delay-${Math.min(exIdx + 1, 4)}`} style={{ marginBottom: 14 }}>
            {/* Exercise header */}
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 700, fontSize: 17 }}>{ex.name}</div>
                {ex.isCompound && (
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 4, background: 'rgba(255,69,0,0.12)', color: 'var(--accent)', letterSpacing: 0.5 }}
                    title="Works multiple muscle groups at once">COMPOUND</span>
                )}
              </div>
              <div style={{ color: 'var(--text2)', fontSize: 12 }}>
                <strong>{ex.sets} sets × {ex.reps} reps</strong>
                {muscleTargets && <> · {muscleTargets}</>}
                {ex.rest && <> · {getRestLabel(ex.rest).label} rest</>}
              </div>
            </div>

            <ProgressionBadge suggestion={progressionMap[ex.id]} />
            <ExerciseTips tips={ex.tips} exerciseName={ex.name} />

            {/* Set table */}
            <div>
              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: '30px 1fr 1fr 60px 28px', gap: 7, marginBottom: 6, padding: '0 2px' }}>
                {['', 'kg', 'Reps', 'Done', ''].map((h, i) => (
                  <div key={i} style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</div>
                ))}
              </div>

              {(sets[ex.id] || []).map((set, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '30px 1fr 1fr 60px 28px',
                  gap: 7, marginBottom: 7, alignItems: 'center',
                  opacity: set.done ? 0.42 : 1, transition: 'opacity 0.2s',
                }}>
                  <SetTypePicker value={set.type || 'normal'} onChange={v => updateSetType(ex.id, i, v)} />
                  <input
                    className="input" type="number" placeholder={isFirstTimer ? 'kg' : '0'}
                    value={set.weight}
                    onChange={e => updateSet(ex.id, i, 'weight', e.target.value)}
                    style={{ padding: '7px 10px', fontSize: 14 }} disabled={set.done}
                  />
                  <input
                    className="input" type="number" placeholder={ex.reps?.toString() || '0'}
                    value={set.reps}
                    onChange={e => updateSet(ex.id, i, 'reps', e.target.value)}
                    style={{ padding: '7px 10px', fontSize: 14 }} disabled={set.done}
                  />
                  <button onClick={() => toggleSet(ex.id, i)} style={{
                    padding: '7px 0', border: 'none', borderRadius: 7, cursor: 'pointer',
                    fontWeight: 700, fontSize: 15,
                    background: set.done ? 'var(--green)' : 'var(--border)',
                    color: set.done ? '#000' : 'var(--text2)',
                    transition: 'all 0.15s',
                  }} title={set.done ? 'Undo' : 'Mark done'}>{set.done ? '✓' : '○'}</button>
                  <button onClick={() => removeSet(ex.id, i)} style={{
                    width: 26, height: 26, border: 'none', borderRadius: 6,
                    background: 'transparent', color: 'var(--text3)',
                    cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>×</button>
                </div>
              ))}

              <button onClick={() => addSet(ex.id)} style={{
                background: 'none', border: '1px dashed var(--border)', borderRadius: 7,
                color: 'var(--text3)', padding: '5px 14px', cursor: 'pointer', fontSize: 12,
                marginTop: 2, width: '100%', transition: 'all 0.15s', fontFamily: 'var(--font-body)',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text3)'; }}>
                + Add Set
              </button>
            </div>

            {/* Per-exercise notes */}
            <div style={{ marginTop: 12 }}>
              <textarea
                placeholder="Notes for this exercise (optional)…"
                value={notes[ex.id] || ''}
                onChange={e => setNotes(prev => ({ ...prev, [ex.id]: e.target.value }))}
                style={{
                  width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)',
                  borderRadius: 7, color: 'var(--text)', fontFamily: 'var(--font-body)',
                  fontSize: 12, padding: '7px 10px', resize: 'none', outline: 'none',
                  minHeight: 36, lineHeight: 1.5,
                }}
                rows={1}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>
        );
      })}

      {/* Cooldown */}
      {phase === 'cooldown' && (
        <div className="card animate-in" style={{ marginBottom: 16 }}>
          <div className="section-title">🧘 Cool Down</div>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.6 }}>
            Spend 5–10 minutes cooling down to reduce soreness and improve recovery.
          </p>
          {workoutDay.cooldown?.map((item, i) => (
            <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: 'var(--text3)', fontSize: 12, minWidth: 18 }}>{i + 1}.</span>
              {item}
            </div>
          ))}
        </div>
      )}

      {/* Finish button */}
      {phase === 'workout' && (
        <div style={{ marginTop: 8, marginBottom: 32 }}>
          <button
            className="btn btn-primary btn-full btn-lg"
            onClick={completeWorkout}
            disabled={completing}
            style={{ position: 'relative' }}
          >
            {completing
              ? <><div className="spinner" /> Saving…</>
              : <>🏆 Finish Workout — {Math.round(progress * 100)}% complete</>}
          </button>
          {progress < 1 && progress > 0 && (
            <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
              You can finish early — all logged sets will be saved.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
