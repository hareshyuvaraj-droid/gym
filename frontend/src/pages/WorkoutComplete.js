import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 2,
      color: ['#ff4500', '#00e676', '#ffd600', '#5b9bff', '#ff7033'][Math.floor(Math.random() * 5)],
      size: 6 + Math.random() * 8,
      rotate: Math.random() * 360,
    }))
  );
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 10 }}>
      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.x}%`, top: 0,
          width: p.size, height: p.size,
          background: p.color,
          borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          animation: `confettiFall ${p.duration}s ${p.delay}s ease-in both`,
          transform: `rotate(${p.rotate}deg)`,
        }} />
      ))}
    </div>
  );
}

export default function WorkoutComplete() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showConfetti, setShowConfetti] = useState(true);

  const {
    workoutName = 'Workout',
    duration = 0,
    totalVolume = 0,
    setsCompleted = 0,
    xpEarned = 0,
    newStreak = 1,
    prs = [],
    totalWorkouts = 1,
  } = location.state || {};

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const milestones = [
    { check: totalWorkouts === 1,  icon: '🎉', msg: "First workout EVER — this is where legends begin!" },
    { check: totalWorkouts === 5,  icon: '⭐', msg: "5 workouts down. You're building a real habit!" },
    { check: totalWorkouts === 10, icon: '💪', msg: "10 workouts! You've officially crossed the beginner threshold." },
    { check: totalWorkouts === 25, icon: '🔥', msg: "25 sessions. You're not a beginner anymore." },
    { check: totalWorkouts === 50, icon: '🏆', msg: "50 workouts. Half a century. Absolute machine." },
  ].find(m => m.check);

  const stats = [
    { icon: '⏱️', label: 'Duration',      value: `${duration} min`,             color: 'var(--blue)'   },
    { icon: '⚡', label: 'XP Earned',      value: `+${xpEarned}`,               color: 'var(--yellow)' },
    { icon: '💪', label: 'Sets Completed', value: setsCompleted,                 color: 'var(--green)'  },
    { icon: '🏋️', label: 'Volume Lifted',  value: `${totalVolume.toLocaleString()} kg`, color: 'var(--accent)' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {showConfetti && <Confetti />}

      <div style={{ width: '100%', maxWidth: 520, position: 'relative', zIndex: 20 }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="animate-pop" style={{ fontSize: 80, marginBottom: 12, display: 'block' }}>🏆</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, letterSpacing: 2, color: 'var(--green)', marginBottom: 6 }}>
            WORKOUT DONE
          </div>
          <div style={{ color: 'var(--text2)', fontSize: 15 }}>{workoutName}</div>
          {newStreak > 1 && (
            <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', borderRadius: 20, background: 'rgba(255,69,0,0.12)', border: '1px solid rgba(255,69,0,0.25)' }}>
              <span style={{ fontSize: 18 }}>🔥</span>
              <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{newStreak} day streak!</span>
            </div>
          )}
        </div>

        {/* Milestone banner */}
        {milestones && (
          <div className="animate-in" style={{
            background: 'linear-gradient(135deg, rgba(255,214,0,0.1), rgba(255,214,0,0.03))',
            border: '1px solid rgba(255,214,0,0.28)',
            borderRadius: 14, padding: '14px 18px', marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 28 }}>{milestones.icon}</span>
            <span style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>{milestones.msg}</span>
          </div>
        )}

        {/* PRs */}
        {prs?.length > 0 && (
          <div className="animate-in" style={{
            background: 'rgba(0,230,118,0.07)', border: '1px solid rgba(0,230,118,0.25)',
            borderRadius: 14, padding: '14px 18px', marginBottom: 20,
          }}>
            <div style={{ fontWeight: 700, color: 'var(--green)', marginBottom: 10, fontSize: 14 }}>
              🎯 New Personal Records!
            </div>
            {prs.map((pr, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4 }}>
                {pr.exercise}: <strong style={{ color: 'var(--text)' }}>{pr.weight}kg × {pr.reps}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Stats grid */}
        <div className="grid-2" style={{ marginBottom: 24, gap: 12 }}>
          {stats.map((s, i) => (
            <div key={s.label} className={`card animate-in delay-${i + 1}`} style={{ textAlign: 'center', padding: '18px 14px' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Motivational message */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 12, padding: '14px 18px', marginBottom: 24, fontSize: 14, color: 'var(--text2)', lineHeight: 1.7,
        }}>
          {duration < 20
            ? "Even a short session beats no session. Consistency is the game. See you next time 💪"
            : duration < 45
            ? "Solid session! You're building the habit. That's what matters most right now."
            : "That was a serious session. Recovery starts now — eat well, sleep well."}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Link to="/" className="btn btn-primary btn-full btn-lg">🏠 Back to Dashboard</Link>
          <Link to="/progress" className="btn btn-secondary btn-full">📈 View Progress</Link>
          <Link to="/nutrition" className="btn btn-ghost btn-full" style={{ fontSize: 13 }}>🥗 Log Today's Food</Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--text3)' }}>
          Total workouts: <strong style={{ color: 'var(--text)' }}>{totalWorkouts}</strong>
        </div>
      </div>
    </div>
  );
}
