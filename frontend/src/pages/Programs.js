import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const goalInfo = {
  muscle_gain:     { label: 'Build Muscle',   icon: '💪', color: 'var(--blue)'   },
  fat_loss:        { label: 'Lose Fat',        icon: '🔥', color: 'var(--accent)' },
  strength:        { label: 'Get Stronger',   icon: '🏋️', color: 'var(--yellow)' },
  endurance:       { label: 'Endurance',       icon: '🏃', color: 'var(--green)'  },
  general_fitness: { label: 'General Fitness', icon: '⚡', color: 'var(--purple)' },
};

const levelIcon = { beginner: '🌱', intermediate: '⚡', advanced: '🔱' };
const levelColor = { beginner: 'var(--green)', intermediate: 'var(--yellow)', advanced: 'var(--accent)' };

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [filter, setFilter] = useState({ goal: '', level: '', search: '' });
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/programs/seed').catch(() => {});
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.goal) params.append('goal', filter.goal);
      if (filter.level) params.append('level', filter.level);
      const res = await API.get(`/programs?${params}`);
      setPrograms(res.data);
    } catch { toast.error('Failed to load programs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPrograms(); }, [filter.goal, filter.level]);

  const enroll = async (programId) => {
    setEnrolling(programId);
    try {
      await API.post(`/programs/${programId}/enroll`);
      updateUser({ currentProgram: programId });
      toast.success('Enrolled! Time to get to work 🔥');
      navigate(`/workout/${programId}/1/1`);
    } catch { toast.error('Failed to enroll'); }
    finally { setEnrolling(null); }
  };

  const unenroll = async () => {
    if (!window.confirm('Switch programs? Your workout history stays, but the active program will be cleared.')) return;
    try {
      await API.post('/programs/unenroll').catch(() => {});
      updateUser({ currentProgram: null });
      toast.success('Program cleared — pick a new one!');
    } catch { toast.error('Failed to unenroll'); }
  };

  const filtered = programs.filter(p =>
    !filter.search || p.name.toLowerCase().includes(filter.search.toLowerCase()) || p.description?.toLowerCase().includes(filter.search.toLowerCase())
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 22 }}>
        <div className="page-title">PROGRAMS</div>
        <p style={{ color: 'var(--text2)', marginTop: 4, fontSize: 13 }}>Science-backed programs designed for real results</p>
      </div>

      {/* Help banner */}
      <div style={{
        marginBottom: 22, padding: '14px 18px', borderRadius: 12,
        background: 'rgba(0,230,118,0.06)', border: '1px solid rgba(0,230,118,0.18)',
        display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 22 }}>🤔</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)', marginBottom: 1 }}>Not sure which to pick?</div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>Answer 3 quick questions and we'll match the right program for your goal.</div>
        </div>
        <a href="/onboarding" style={{
          padding: '7px 16px', borderRadius: 8,
          background: 'rgba(0,230,118,0.12)', color: 'var(--green)',
          fontWeight: 700, fontSize: 13, textDecoration: 'none',
          border: '1px solid rgba(0,230,118,0.28)', whiteSpace: 'nowrap',
        }}>🎯 Take the Quiz</a>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
        <input
          className="input" placeholder="🔍 Search programs…"
          value={filter.search} onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
          style={{ maxWidth: 220 }}
        />
        <select className="input" style={{ maxWidth: 190 }} value={filter.goal} onChange={e => setFilter(p => ({ ...p, goal: e.target.value }))}>
          <option value="">All Goals</option>
          <option value="muscle_gain">💪 Build Muscle</option>
          <option value="fat_loss">🔥 Lose Fat</option>
          <option value="strength">🏋️ Get Stronger</option>
          <option value="general_fitness">⚡ General Fitness</option>
        </select>
        <select className="input" style={{ maxWidth: 190 }} value={filter.level} onChange={e => setFilter(p => ({ ...p, level: e.target.value }))}>
          <option value="">All Levels</option>
          <option value="beginner">🌱 Beginner</option>
          <option value="intermediate">⚡ Intermediate</option>
          <option value="advanced">🔱 Advanced</option>
        </select>
        {(filter.goal || filter.level || filter.search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilter({ goal: '', level: '', search: '' })}>
            ✕ Clear
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)' }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No programs match</div>
          <button className="btn btn-ghost" onClick={() => setFilter({ goal: '', level: '', search: '' })}>Clear filters</button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((program, idx) => {
            const goal = goalInfo[program.goal] || goalInfo.general_fitness;
            const isEnrolled = user?.currentProgram === program._id;
            return (
              <div key={program._id} className={`card animate-in delay-${(idx % 4) + 1}`}
                style={{ borderColor: isEnrolled ? 'rgba(255,69,0,0.5)' : 'var(--border)', position: 'relative', transition: 'all 0.2s' }}>
                {isEnrolled && (
                  <div style={{ position: 'absolute', top: 14, right: 14 }}>
                    <span className="badge badge-accent">● Active</span>
                  </div>
                )}
                <div style={{ fontSize: 34, marginBottom: 10 }}>{goal.icon}</div>
                <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 6 }}>{program.name}</h3>
                <p style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
                  {program.description?.slice(0, 100)}{program.description?.length > 100 ? '…' : ''}
                </p>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 18 }}>
                  <span className="badge" style={{ background: `${goal.color}18`, color: goal.color, border: `1px solid ${goal.color}38` }}>{goal.label}</span>
                  <span className="badge" style={{ background: `${levelColor[program.level]}12`, color: levelColor[program.level], border: `1px solid ${levelColor[program.level]}30` }}>
                    {levelIcon[program.level]} {program.level}
                  </span>
                  <span className="badge badge-ghost">{program.durationWeeks}wk</span>
                  <span className="badge badge-ghost">{program.daysPerWeek}×/wk</span>
                </div>

                <button
                  className={`btn ${isEnrolled ? 'btn-secondary' : 'btn-primary'} btn-full`}
                  onClick={() => isEnrolled ? navigate(`/workout/${program._id}/1/1`) : enroll(program._id)}
                  disabled={enrolling === program._id}
                >
                  {enrolling === program._id ? <><div className="spinner" />Enrolling…</> : isEnrolled ? '▶ Continue Program' : '🚀 Start This Program'}
                </button>
                {isEnrolled && (
                  <button className="btn btn-ghost btn-full" style={{ marginTop: 8, fontSize: 12, color: 'var(--text3)' }} onClick={unenroll}>
                    🔄 Switch Program
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
