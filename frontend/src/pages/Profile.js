import React, { useState } from 'react';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ACHIEVEMENTS = [
  { icon: '🏋️', label: 'First Rep',       desc: 'Complete your first workout',       check: u => (u?.totalWorkouts || 0) >= 1 },
  { icon: '🔥', label: '3-Day Streak',     desc: 'Work out 3 days in a row',          check: u => (u?.streak || 0) >= 3 },
  { icon: '💪', label: '10 Workouts',      desc: 'Log 10 total workouts',             check: u => (u?.totalWorkouts || 0) >= 10 },
  { icon: '⚡', label: '1,000 XP',         desc: 'Earn 1000 XP',                      check: u => (u?.xp || 0) >= 1000 },
  { icon: '🏆', label: '30 Workouts',      desc: 'Log 30 total workouts',             check: u => (u?.totalWorkouts || 0) >= 30 },
  { icon: '🔱', label: 'Level 5',          desc: 'Reach Level 5',                     check: u => Math.floor((u?.xp || 0) / 500) + 1 >= 5 },
  { icon: '🌋', label: '7-Day Streak',     desc: 'Work out 7 days in a row',          check: u => (u?.streak || 0) >= 7 },
  { icon: '💯', label: '100 Workouts',     desc: 'Log 100 total workouts',            check: u => (u?.totalWorkouts || 0) >= 100 },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', age: user?.age || '', weight: user?.weight || '',
    height: user?.height || '', fitnessGoal: user?.fitnessGoal || 'general_fitness',
    fitnessLevel: user?.fitnessLevel || 'beginner',
  });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('profile');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await API.put('/auth/me', { ...form, age: +form.age, weight: +form.weight, height: +form.height });
      updateUser(res.data);
      toast.success('Profile updated! 💾');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const level = Math.floor((user?.xp || 0) / 500) + 1;
  const xpToNext = 500 - ((user?.xp || 0) % 500);
  const xpPct = ((user?.xp || 0) % 500) / 5;

  const unlocked = ACHIEVEMENTS.filter(a => a.check(user));
  const nextUp = ACHIEVEMENTS.find(a => !a.check(user));

  // BMI calc
  const bmi = user?.weight && user?.height ? (user.weight / ((user.height / 100) ** 2)).toFixed(1) : null;
  const bmiLabel = bmi ? (bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese') : null;
  const bmiColor = bmi ? (bmi < 18.5 ? 'var(--blue)' : bmi < 25 ? 'var(--green)' : bmi < 30 ? 'var(--yellow)' : 'var(--accent)') : null;

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <div className="page-title" style={{ marginBottom: 24 }}>PROFILE</div>

      {/* Hero card */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(255,69,0,0.12), rgba(255,112,51,0.04))', borderColor: 'rgba(255,69,0,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{
            width: 70, height: 70, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 28, color: 'white',
            boxShadow: '0 4px 20px var(--accent-glow)',
            flexShrink: 0,
          }}>{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{user?.name}</div>
            <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{user?.email}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <span className="badge badge-accent">Level {level}</span>
              <span className="badge badge-green">🔥 {user?.streak || 0} streak</span>
              <span className="badge badge-yellow">⚡ {(user?.xp || 0).toLocaleString()} XP</span>
              {unlocked.length > 0 && <span className="badge badge-blue">🏅 {unlocked.length}/{ACHIEVEMENTS.length} badges</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--yellow)', lineHeight: 1 }}>{user?.totalWorkouts || 0}</div>
            <div style={{ color: 'var(--text3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8 }}>workouts</div>
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', marginBottom: 5 }}>
            <span>Level {level}</span>
            <span>{xpToNext.toLocaleString()} XP to Level {level + 1}</span>
          </div>
          <div className="progress-bar" style={{ height: 9 }}>
            <div className="progress-bar-fill" style={{ width: `${xpPct}%` }} />
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="tab-bar" style={{ marginBottom: 20 }}>
        {[['profile', '👤 Profile'], ['achievements', '🏅 Achievements'], ['stats', '📊 Stats']].map(([key, label]) => (
          <button key={key} className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card animate-in">
          <div className="section-title">Edit Profile</div>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div><label className="label">Age</label><input className="input" type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="e.g. 25" /></div>
            <div><label className="label">Weight (kg)</label><input className="input" type="number" value={form.weight} onChange={e => set('weight', e.target.value)} placeholder="e.g. 75" /></div>
            <div><label className="label">Height (cm)</label><input className="input" type="number" value={form.height} onChange={e => set('height', e.target.value)} placeholder="e.g. 175" /></div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Fitness Goal</label>
            <select className="input" value={form.fitnessGoal} onChange={e => set('fitnessGoal', e.target.value)}>
              <option value="muscle_gain">💪 Build Muscle</option>
              <option value="fat_loss">🔥 Lose Fat</option>
              <option value="strength">🏋️ Get Stronger</option>
              <option value="endurance">🏃 Build Endurance</option>
              <option value="general_fitness">⚡ General Fitness</option>
            </select>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label className="label">Experience Level</label>
            <select className="input" value={form.fitnessLevel} onChange={e => set('fitnessLevel', e.target.value)}>
              <option value="beginner">🌱 Beginner (0–1 year)</option>
              <option value="intermediate">⚡ Intermediate (1–3 years)</option>
              <option value="advanced">🔱 Advanced (3+ years)</option>
            </select>
          </div>

          {/* BMI display */}
          {bmi && (
            <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 10, background: 'var(--bg3)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>BMI (Body Mass Index)</span>
                <span style={{ fontWeight: 700, color: bmiColor, fontSize: 16 }}>{bmi} — {bmiLabel}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>BMI is a rough estimate. Muscle mass is not accounted for.</div>
            </div>
          )}

          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <><div className="spinner" /> Saving…</> : '💾 Save Changes'}
          </button>
        </div>
      )}

      {tab === 'achievements' && (
        <div className="animate-in">
          {nextUp && (
            <div style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 10, background: 'rgba(91,155,255,0.07)', border: '1px solid rgba(91,155,255,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 22 }}>🎯</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue)' }}>Next: {nextUp.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{nextUp.desc}</div>
              </div>
            </div>
          )}
          <div className="grid-3">
            {ACHIEVEMENTS.map(a => {
              const earned = a.check(user);
              return (
                <div key={a.label} style={{
                  padding: '18px 14px', borderRadius: 12, textAlign: 'center',
                  background: earned ? 'rgba(0,230,118,0.07)' : 'var(--surface)',
                  border: `1px solid ${earned ? 'rgba(0,230,118,0.22)' : 'var(--border)'}`,
                  transition: 'all 0.2s',
                  opacity: earned ? 1 : 0.6,
                }}>
                  <div style={{ fontSize: 30, marginBottom: 6, filter: earned ? 'none' : 'grayscale(1)' }}>{a.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: earned ? 'var(--green)' : 'var(--text3)', marginBottom: 3 }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.4 }}>{a.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'stats' && (
        <div className="animate-in">
          <div className="grid-2">
            {[
              { label: 'Total Workouts', value: user?.totalWorkouts || 0, icon: '💪', color: 'var(--blue)' },
              { label: 'Current Streak', value: `${user?.streak || 0}d`, icon: '🔥', color: 'var(--accent)' },
              { label: 'XP Earned', value: (user?.xp || 0).toLocaleString(), icon: '⚡', color: 'var(--yellow)' },
              { label: 'Current Level', value: `Lv ${level}`, icon: '🏆', color: 'var(--green)' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          {bmi && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="section-title">Body Metrics</div>
              <div className="grid-2">
                {[
                  { label: 'Weight', value: `${user.weight} kg` },
                  { label: 'Height', value: `${user.height} cm` },
                  { label: 'BMI', value: bmi, color: bmiColor },
                  { label: 'Classification', value: bmiLabel, color: bmiColor },
                ].map(m => (
                  <div key={m.label} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 }}>{m.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: m.color || 'var(--text)' }}>{m.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
