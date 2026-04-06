import React, { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const METRICS = [
  { key: 'weight',    label: 'Weight',    unit: 'kg',  color: 'var(--accent)',  icon: '⚖️',  tip: 'Weigh yourself first thing in the morning before eating.' },
  { key: 'bodyFat',   label: 'Body Fat',  unit: '%',   color: 'var(--yellow)',  icon: '📊',  tip: 'Use a smart scale or tape measure. Trends matter more than the exact number.' },
  { key: 'chest',     label: 'Chest',     unit: 'cm',  color: 'var(--blue)',    icon: '📏',  tip: 'At the widest point, arms relaxed.' },
  { key: 'waist',     label: 'Waist',     unit: 'cm',  color: 'var(--green)',   icon: '📏',  tip: 'At your belly button, standing relaxed.' },
  { key: 'hips',      label: 'Hips',      unit: 'cm',  color: '#c084fc',        icon: '📏',  tip: 'At the widest part of your hips and glutes.' },
  { key: 'biceps',    label: 'Biceps',    unit: 'cm',  color: 'var(--accent)',  icon: '💪',  tip: 'Arm hanging relaxed, at the peak.' },
  { key: 'thighs',    label: 'Thighs',    unit: 'cm',  color: '#f472b6',        icon: '📏',  tip: 'Widest part of your upper thigh.' },
  { key: 'shoulders', label: 'Shoulders', unit: 'cm',  color: '#34d399',        icon: '📏',  tip: 'Around the widest part of your shoulders.' },
];

function Delta({ current, previous, unit, inverse }) {
  if (previous == null || current == null || current === '') return null;
  const diff = parseFloat(current) - parseFloat(previous);
  if (Math.abs(diff) < 0.05) return <span style={{ fontSize: 11, color: 'var(--text3)', marginLeft: 6 }}>↔</span>;
  const isGood = inverse ? diff < 0 : diff > 0;
  return (
    <span style={{ fontSize: 11, marginLeft: 6, fontWeight: 700, color: isGood ? 'var(--green)' : 'var(--accent)' }}>
      {diff > 0 ? '▲' : '▼'}{Math.abs(diff).toFixed(1)}{unit}
    </span>
  );
}

function MetricChart({ data, metricKey, color, unit }) {
  const chartData = data.slice().reverse()
    .map(m => ({ date: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), value: m[metricKey] }))
    .filter(d => d.value != null && d.value !== '');

  if (chartData.length < 2) return (
    <div style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 12, flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 28 }}>📈</span>Log 2+ entries to see trend
    </div>
  );

  const vals = chartData.map(d => d.value).filter(Boolean);
  const pad = (Math.max(...vals) - Math.min(...vals)) * 0.2 || 1;

  return (
    <ResponsiveContainer width="100%" height={130}>
      <LineChart data={chartData}>
        <XAxis dataKey="date" tick={{ fill: '#9898b8', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis domain={[Math.min(...vals) - pad, Math.max(...vals) + pad]} tick={{ fill: '#9898b8', fontSize: 10 }} axisLine={false} tickLine={false} width={34} />
        <Tooltip contentStyle={{ background: '#1e1e2c', border: '1px solid #2a2a3f', borderRadius: 8, color: '#f0f0f8', fontSize: 12 }} formatter={v => [`${v}${unit}`, '']} />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 3 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function SummaryCard({ measurements }) {
  if (measurements.length < 2) return null;
  const latest = measurements[0];
  const oldest = measurements[measurements.length - 1];
  const days = Math.round((new Date(latest.date) - new Date(oldest.date)) / 86400000);
  const changes = METRICS
    .filter(m => latest[m.key] != null && oldest[m.key] != null)
    .map(m => ({ ...m, diff: parseFloat(latest[m.key]) - parseFloat(oldest[m.key]) }))
    .filter(m => Math.abs(m.diff) > 0.05);
  if (!changes.length) return null;

  return (
    <div style={{ background: 'linear-gradient(135deg,rgba(0,230,118,.08),rgba(0,230,118,.03))', border: '1px solid rgba(0,230,118,.25)', borderRadius: 14, padding: '18px 20px', marginBottom: 24 }}>
      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)', marginBottom: 4 }}>📊 Your transformation over {days} days</div>
      <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12 }}>First entry vs latest</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {changes.map(m => {
          const good = (m.key === 'waist' || m.key === 'bodyFat') ? m.diff < 0 : m.diff > 0;
          return (
            <div key={m.key} style={{ padding: '5px 12px', borderRadius: 8, fontWeight: 600, fontSize: 12, background: good ? 'rgba(0,230,118,.1)' : 'rgba(255,77,0,.1)', border: `1px solid ${good ? 'rgba(0,230,118,.2)' : 'rgba(255,77,0,.2)'}`, color: good ? 'var(--green)' : 'var(--accent)' }}>
              {m.icon} {m.label}: {m.diff > 0 ? '+' : ''}{m.diff.toFixed(1)}{m.unit}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Progress() {
  const [measurements, setMeasurements] = useState([]);
  const [prs, setPrs] = useState([]);
  const [form, setForm] = useState({});
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('body');
  const [chartMetric, setChartMetric] = useState('weight');

  useEffect(() => {
    API.get('/progress/measurements').then(r => setMeasurements(r.data)).catch(() => {});
    API.get('/progress/prs').then(r => setPrs(r.data)).catch(() => {});
  }, []);

  // Pre-fill form from last entry so users only update what changed
  useEffect(() => {
    if (measurements.length > 0) {
      const last = measurements[0];
      const prefill = {};
      METRICS.forEach(m => { if (last[m.key] != null) prefill[m.key] = last[m.key]; });
      setForm(prefill);
    }
  }, [measurements]);

  const saveMeasurement = async () => {
    const hasValue = METRICS.some(m => form[m.key] != null && form[m.key] !== '');
    if (!hasValue) { toast.error('Fill in at least one measurement'); return; }
    setSaving(true);
    try {
      const payload = { notes };
      METRICS.forEach(m => { if (form[m.key] != null && form[m.key] !== '') payload[m.key] = form[m.key]; });
      const res = await API.post('/progress/measurements', payload);
      setMeasurements(prev => [res.data, ...prev]);
      setNotes('');
      toast.success('Saved! 📊');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const last = measurements[0];
  const prev = measurements[1];
  const activeMetric = METRICS.find(m => m.key === chartMetric);

  return (
    <div className="page">
      <div className="page-title" style={{ marginBottom: 8 }}>PROGRESS</div>
      <p style={{ color: 'var(--text2)', marginBottom: 24 }}>Track your transformation</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {[{ key: 'body', label: '📏 Measurements' }, { key: 'charts', label: '📈 Trends' }, { key: 'prs', label: '🏆 Personal Records' }].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-ghost'}`}>{t.label}</button>
        ))}
      </div>

      {/* ─── BODY MEASUREMENTS ─── */}
      {tab === 'body' && (
        <div>
          <SummaryCard measurements={measurements} />
          <div className="grid-2" style={{ marginBottom: 24 }}>

            {/* Log form */}
            <div className="card">
              <div className="section-title">Log Today</div>
              <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 8, background: 'rgba(77,148,255,.07)', border: '1px solid rgba(77,148,255,.18)', fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
                💡 Fields pre-fill from your last entry. Only change what you measured today.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                {METRICS.map(m => (
                  <div key={m.key}>
                    <label className="label" style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3, fontSize: 12 }}>
                      {m.icon} {m.label}
                      {prev?.[m.key] != null && form[m.key] != null && form[m.key] !== '' && (
                        <Delta current={form[m.key]} previous={prev[m.key]} unit={m.unit} inverse={m.key === 'waist' || m.key === 'bodyFat'} />
                      )}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input className="input" type="number" step={m.key === 'bodyFat' ? '0.1' : '0.5'}
                        placeholder={m.key === 'bodyFat' ? '18.5' : '—'}
                        value={form[m.key] ?? ''} onChange={e => setForm(p => ({ ...p, [m.key]: e.target.value }))}
                        style={{ paddingRight: 30, fontSize: 13 }} />
                      <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: 'var(--text3)', pointerEvents: 'none' }}>{m.unit}</span>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2, lineHeight: 1.3 }}>{m.tip}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 12 }}>
                <label className="label" style={{ fontSize: 12 }}>Notes (optional)</label>
                <input className="input" placeholder="e.g. post-deload, feeling leaner" value={notes} onChange={e => setNotes(e.target.value)} style={{ fontSize: 13 }} />
              </div>
              <button className="btn btn-primary btn-full" onClick={saveMeasurement} disabled={saving}>
                {saving ? <div className="spinner" /> : '📊 Save Measurements'}
              </button>
            </div>

            {/* Latest snapshot */}
            <div className="card">
              <div className="section-title">Latest Snapshot</div>
              {!last ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📏</div>
                  Log your first measurements to see your snapshot here.
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12 }}>
                    {new Date(last.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </div>
                  {METRICS.filter(m => last[m.key] != null).map(m => (
                    <div key={m.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: 13, color: 'var(--text2)' }}>{m.icon} {m.label}</span>
                      <span style={{ fontWeight: 700, fontSize: 14, color: m.color }}>
                        {last[m.key]}{m.unit}
                        {prev?.[m.key] != null && <Delta current={last[m.key]} previous={prev[m.key]} unit={m.unit} inverse={m.key === 'waist' || m.key === 'bodyFat'} />}
                      </span>
                    </div>
                  ))}
                  {last.notes && <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text3)', fontStyle: 'italic' }}>"{last.notes}"</div>}
                </div>
              )}
            </div>
          </div>

          {/* History table */}
          {measurements.length > 0 && (
            <div className="card">
              <div className="section-title">Full History</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '6px 10px', color: 'var(--text3)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>Date</th>
                      {METRICS.map(m => <th key={m.key} style={{ textAlign: 'left', padding: '6px 10px', color: 'var(--text3)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{m.icon} {m.label}</th>)}
                      <th style={{ textAlign: 'left', padding: '6px 10px', color: 'var(--text3)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {measurements.map((m, idx) => {
                      const p = measurements[idx + 1];
                      return (
                        <tr key={m._id}>
                          <td style={{ padding: '9px 10px', borderBottom: '1px solid var(--border)', color: 'var(--text2)', whiteSpace: 'nowrap' }}>{new Date(m.date).toLocaleDateString()}</td>
                          {METRICS.map(metric => {
                            const val = m[metric.key];
                            const pv = p?.[metric.key];
                            const diff = val != null && pv != null ? parseFloat(val) - parseFloat(pv) : null;
                            const good = diff == null ? null : (metric.key === 'waist' || metric.key === 'bodyFat') ? diff < 0 : diff > 0;
                            return (
                              <td key={metric.key} style={{ padding: '9px 10px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                                {val != null ? (
                                  <span>{val}{metric.unit}
                                    {diff != null && Math.abs(diff) > 0.05 && (
                                      <span style={{ fontSize: 10, marginLeft: 4, color: good ? 'var(--green)' : 'var(--accent)' }}>{diff > 0 ? '▲' : '▼'}{Math.abs(diff).toFixed(1)}</span>
                                    )}
                                  </span>
                                ) : <span style={{ color: 'var(--text3)' }}>—</span>}
                              </td>
                            );
                          })}
                          <td style={{ padding: '9px 10px', borderBottom: '1px solid var(--border)', color: 'var(--text3)', fontSize: 11, fontStyle: 'italic' }}>{m.notes || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── TRENDS ─── */}
      {tab === 'charts' && (
        <div>
          {measurements.length < 2 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px 32px' }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>📈</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Log 2+ measurements to see trends</div>
              <p style={{ color: 'var(--text2)' }}>Go to Measurements and log your first entry.</p>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
                {METRICS.filter(m => measurements.some(e => e[m.key] != null)).map(m => (
                  <button key={m.key} onClick={() => setChartMetric(m.key)} style={{
                    padding: '6px 14px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: 13,
                    background: chartMetric === m.key ? m.color : 'var(--surface)',
                    color: chartMetric === m.key ? '#fff' : 'var(--text2)',
                    border: `1px solid ${chartMetric === m.key ? m.color : 'var(--border)'}`,
                    transition: 'all .15s',
                  }}>{m.icon} {m.label}</button>
                ))}
              </div>

              <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{activeMetric?.icon} {activeMetric?.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>{activeMetric?.tip}</div>
                <MetricChart data={measurements} metricKey={chartMetric} color={activeMetric?.color || 'var(--accent)'} unit={activeMetric?.unit || ''} />
              </div>

              <div className="grid-2">
                {METRICS.filter(m => m.key !== chartMetric && measurements.some(e => e[m.key] != null)).map(m => (
                  <div key={m.key} className="card" style={{ cursor: 'pointer' }} onClick={() => setChartMetric(m.key)}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, color: 'var(--text2)' }}>{m.icon} {m.label}</div>
                    <MetricChart data={measurements} metricKey={m.key} color={m.color} unit={m.unit} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── PERSONAL RECORDS ─── */}
      {tab === 'prs' && (
        <div>
          <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 10, background: 'rgba(77,148,255,.07)', border: '1px solid rgba(77,148,255,.18)', fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
            🤖 <strong>How PRs work:</strong> Every set you log is tracked automatically. When you beat your previous best, APEX updates your PR — no manual input needed.
          </div>
          {prs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px 32px' }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>🏆</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Your PRs will appear here</div>
              <p style={{ color: 'var(--text2)', maxWidth: 380, margin: '0 auto 24px', lineHeight: 1.6 }}>Log a few workouts and your personal records will show up automatically.</p>
              <a href="/programs" style={{ display: 'inline-block', padding: '10px 24px', borderRadius: 8, background: 'var(--accent)', color: 'white', fontWeight: 700, textDecoration: 'none' }}>▶ Start a Workout</a>
            </div>
          ) : (
            <div className="grid-3">
              {prs.map(pr => (
                <div key={pr._id} className="stat-card">
                  <div style={{ fontSize: 24, marginBottom: 8 }}>🏆</div>
                  <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 15 }}>{pr.exercise}</div>
                  <div className="stat-value" style={{ fontSize: 32, color: 'var(--yellow)' }}>{pr.oneRepMax}<span style={{ fontSize: 14, color: 'var(--text3)', fontWeight: 400 }}>kg</span></div>
                  <div className="stat-label" style={{ marginBottom: 6 }}>estimated 1RM</div>
                  <div style={{ color: 'var(--text2)', fontSize: 13 }}>{pr.weight}kg × {pr.reps} reps</div>
                  <div style={{ color: 'var(--text3)', fontSize: 11, marginTop: 4 }}>{new Date(pr.date).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
