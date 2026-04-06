import React, { useState, useEffect } from 'react';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SORENESS_LABELS = ['None', 'Mild', 'Moderate', 'Sore', 'Very Sore', 'Wrecked'];
const STRESS_LABELS = ['Zen', 'Calm', 'Okay', 'Stressed', 'Overwhelmed'];
const SORENESS_COLORS = ['var(--green)', 'var(--green)', '#a8e063', 'var(--yellow)', 'var(--accent2)', 'var(--red)'];
const STRESS_COLORS = ['var(--green)', 'var(--green)', '#a8e063', 'var(--yellow)', 'var(--red)'];

function SliderInput({ value, onChange, min, max, labels, colors }) {
  return (
    <div>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(+e.target.value)}
        style={{ width: '100%', accentColor: colors?.[value] || 'var(--accent)', marginBottom: 8 }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {labels.map((l, i) => (
          <span key={i} style={{
            fontSize: 11, color: i === value ? (colors?.[i] || 'var(--accent)') : 'var(--text3)',
            fontWeight: i === value ? 700 : 400, transition: 'all 0.2s',
          }}>{l}</span>
        ))}
      </div>
    </div>
  );
}

function RecoveryWarning({ logs, streak }) {
  const warnings = [];

  if (streak >= 5) {
    warnings.push({
      icon: '⚠️', color: 'var(--red)',
      msg: `${streak} days straight — high injury risk. Consider a rest day today.`,
    });
  }

  const recent = logs.slice(0, 3);
  if (recent.length >= 2) {
    const avgSoreness = recent.reduce((s, l) => s + (l.soreness || 0), 0) / recent.length;
    if (avgSoreness >= 4) {
      warnings.push({
        icon: '🔴', color: 'var(--red)',
        msg: 'High soreness last 3 days. Your muscles need more recovery time.',
      });
    }
    const avgSleep = recent.reduce((s, l) => s + (l.sleepHours || 8), 0) / recent.length;
    if (avgSleep < 6.5) {
      warnings.push({
        icon: '😴', color: 'var(--yellow)',
        msg: `Avg ${avgSleep.toFixed(1)}h sleep recently — under-sleeping kills gains. Aim for 7–9h.`,
      });
    }
    const avgStress = recent.reduce((s, l) => s + (l.stressLevel || 0), 0) / recent.length;
    if (avgStress >= 3.5) {
      warnings.push({
        icon: '🧠', color: 'var(--yellow)',
        msg: 'High stress + training = overreach risk. Consider a lighter session.',
      });
    }
  }

  if (warnings.length === 0) return null;

  return (
    <div style={{ marginBottom: 24 }}>
      {warnings.map((w, i) => (
        <div key={i} className="card" style={{
          marginBottom: 8, display: 'flex', gap: 12, alignItems: 'center',
          border: `1px solid ${w.color}30`,
          background: `${w.color}10`,
        }}>
          <span style={{ fontSize: 22 }}>{w.icon}</span>
          <span style={{ color: 'var(--text)', fontSize: 14 }}>{w.msg}</span>
        </div>
      ))}
    </div>
  );
}

function ReadinessScore({ log }) {
  if (!log) return null;
  const sleep = log.sleepHours || 7;
  const soreness = log.soreness || 0;
  const stress = log.stressLevel || 0;

  const sleepScore = Math.min(100, (sleep / 9) * 100);
  const sorenessScore = 100 - (soreness / 5) * 100;
  const stressScore = 100 - (stress / 4) * 100;
  const score = Math.round((sleepScore * 0.4 + sorenessScore * 0.35 + stressScore * 0.25));

  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--yellow)' : 'var(--red)';
  const label = score >= 80 ? 'Ready to Train' : score >= 60 ? 'Train with Caution' : 'Rest Recommended';

  return (
    <div className="card" style={{ textAlign: 'center', marginBottom: 24 }}>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
        Today's Readiness Score
      </div>
      <div style={{
        fontSize: 72, fontFamily: 'var(--font-display)',
        color, lineHeight: 1, marginBottom: 4,
        textShadow: `0 0 30px ${color}60`,
      }}>{score}</div>
      <div style={{ color, fontWeight: 700, fontSize: 14 }}>{label}</div>
    </div>
  );
}

export default function Recovery() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ sleepHours: 7, soreness: 0, stressLevel: 0, energy: 3, notes: '' });
  const [saving, setSaving] = useState(false);
  const [todayLogged, setTodayLogged] = useState(false);

  useEffect(() => {
    // Load from localStorage (no backend endpoint needed — self-contained)
    try {
      const saved = JSON.parse(localStorage.getItem('recoveryLogs') || '[]');
      setLogs(saved);
      const today = new Date().toDateString();
      setTodayLogged(saved.some(l => new Date(l.date).toDateString() === today));
    } catch {}
  }, []);

  const saveLog = () => {
    setSaving(true);
    try {
      const newLog = {
        ...form,
        date: new Date().toISOString(),
        id: Date.now(),
      };
      const updated = [newLog, ...logs];
      localStorage.setItem('recoveryLogs', JSON.stringify(updated));
      setLogs(updated);
      setTodayLogged(true);
      toast.success('Recovery logged! 💤');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const todayLog = logs.find(l => new Date(l.date).toDateString() === new Date().toDateString());
  const streak = user?.streak || 0;

  return (
    <div className="page">
      <div className="page-title" style={{ marginBottom: 8 }}>RECOVERY</div>
      <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Track sleep, soreness & readiness to train</p>

      <RecoveryWarning logs={logs} streak={streak} />

      {todayLog && <ReadinessScore log={todayLog} />}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Log Form */}
        <div className="card">
          <div className="section-title" style={{ marginBottom: 20 }}>
            {todayLogged ? '✅ Today Logged — Update?' : '📝 Log Today\'s Recovery'}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label" style={{ marginBottom: 12, display: 'block' }}>
              😴 Sleep Hours — <strong style={{ color: 'var(--accent)' }}>{form.sleepHours}h</strong>
            </label>
            <input type="range" min={3} max={12} step={0.5}
              value={form.sleepHours}
              onChange={e => setForm(p => ({ ...p, sleepHours: +e.target.value }))}
              style={{ width: '100%', accentColor: 'var(--blue)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)' }}>
              <span>3h</span><span style={{ color: 'var(--green)', fontWeight: 600 }}>7–9h optimal</span><span>12h</span>
            </div>
          </div>

          <div style={{ marginBottom: 20, padding: '14px 16px', borderRadius: 10, background: 'rgba(255,77,0,0.05)', border: '1px solid rgba(255,77,0,0.15)' }}>
            <label className="label" style={{ marginBottom: 12, display: 'block' }}>
              💪 Muscle Soreness — <strong style={{ color: SORENESS_COLORS[form.soreness] }}>{SORENESS_LABELS[form.soreness]}</strong>
              <span style={{ marginLeft: 8, fontSize: 10, color: 'var(--text3)', fontWeight: 400 }}>how your muscles feel physically</span>
            </label>
            <SliderInput value={form.soreness} onChange={v => setForm(p => ({ ...p, soreness: v }))}
              min={0} max={5} labels={SORENESS_LABELS} colors={SORENESS_COLORS} />
          </div>

          <div style={{ marginBottom: 20, padding: '14px 16px', borderRadius: 10, background: 'rgba(77,148,255,0.05)', border: '1px solid rgba(77,148,255,0.15)' }}>
            <label className="label" style={{ marginBottom: 12, display: 'block' }}>
              🧠 Stress Level — <strong style={{ color: STRESS_COLORS[form.stressLevel] }}>{STRESS_LABELS[form.stressLevel]}</strong>
              <span style={{ marginLeft: 8, fontSize: 10, color: 'var(--text3)', fontWeight: 400 }}>how your mind feels</span>
            </label>
            <SliderInput value={form.stressLevel} onChange={v => setForm(p => ({ ...p, stressLevel: v }))}
              min={0} max={4} labels={STRESS_LABELS} colors={STRESS_COLORS} />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label" style={{ marginBottom: 12, display: 'block' }}>
              ⚡ Energy Level — <strong style={{ color: 'var(--yellow)' }}>{form.energy}/5</strong>
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setForm(p => ({ ...p, energy: n }))}
                  style={{
                    flex: 1, padding: '12px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                    background: form.energy >= n ? 'var(--yellow)' : 'var(--border)',
                    color: form.energy >= n ? '#000' : 'var(--text3)',
                    fontWeight: 700, fontSize: 16, transition: 'all 0.15s',
                  }}>
                  ⚡
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label" style={{ marginBottom: 8, display: 'block' }}>📝 Notes (optional)</label>
            <textarea className="input" rows={2}
              placeholder="Felt tight in my hips, slept poorly due to stress..."
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              style={{ resize: 'none', fontFamily: 'var(--font-body)' }}
            />
          </div>

          <button className="btn btn-primary btn-full" onClick={saveLog} disabled={saving}>
            {saving ? <div className="spinner" /> : '💾 Save Recovery Log'}
          </button>
        </div>

        {/* Weekly Recovery Summary */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 16 }}>📊 7-Day Overview</div>
            {logs.slice(0, 7).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text3)' }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>💤</div>
                <div>Log your first recovery session above</div>
              </div>
            ) : (
              logs.slice(0, 7).map((log, i) => {
                const sleep = log.sleepHours || 0;
                const soreness = log.soreness || 0;
                const sleepOk = sleep >= 7;
                return (
                  <div key={log.id} style={{
                    display: 'flex', gap: 12, alignItems: 'center',
                    padding: '10px 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <div style={{ width: 60, fontSize: 11, color: 'var(--text3)' }}>
                      {new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flex: 1, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: sleepOk ? 'var(--green)' : 'var(--yellow)' }}>
                        😴 {sleep}h
                      </span>
                      <span style={{ fontSize: 12, color: SORENESS_COLORS[soreness] }}>
                        💪 {SORENESS_LABELS[soreness]}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--yellow)' }}>
                        ⚡ {log.energy}/5
                      </span>
                    </div>
                    {log.notes && (
                      <div style={{ fontSize: 11, color: 'var(--text3)', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        title={log.notes}>
                        {log.notes}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Recovery Tips */}
          <div className="card" style={{ background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.2)' }}>
            <div className="section-title" style={{ color: 'var(--green)', marginBottom: 12 }}>💡 Recovery Tips</div>
            {[
              { icon: '😴', tip: '7–9h sleep is when muscle protein synthesis peaks' },
              { icon: '💧', tip: 'Drink 35–45ml of water per kg of bodyweight' },
              { icon: '🥩', tip: 'Eat protein within 2h post-workout (0.4g/kg)' },
              { icon: '🚶', tip: 'Light walking on rest days increases blood flow to muscles' },
            ].map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, fontSize: 13, color: 'var(--text2)' }}>
                <span>{t.icon}</span>
                <span>{t.tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
