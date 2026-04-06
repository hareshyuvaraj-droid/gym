import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const GOALS = [
  { value: 'muscle_gain', icon: '💪', label: 'Build Muscle', desc: 'Gain size and definition' },
  { value: 'fat_loss',    icon: '🔥', label: 'Lose Fat',     desc: 'Burn fat, keep muscle' },
  { value: 'strength',   icon: '🏋️', label: 'Get Stronger', desc: 'Lift heavier over time' },
  { value: 'endurance',  icon: '🏃', label: 'Build Endurance', desc: 'Last longer, go further' },
  { value: 'general_fitness', icon: '⚡', label: 'General Fitness', desc: 'Stay healthy & active' },
];

const EQUIPMENT = [
  { value: 'full_gym',    icon: '🏢', label: 'Full Gym',     desc: 'Barbells, machines, cables' },
  { value: 'dumbbells',   icon: '🏠', label: 'Home + Dumbbells', desc: 'Dumbbells & bodyweight' },
  { value: 'bodyweight',  icon: '🧘', label: 'Bodyweight Only', desc: 'No equipment needed' },
];

const DAYS = [2, 3, 4, 5, 6];

const PROGRAM_MAP = {
  muscle_gain:      { full_gym: 'PPL', dumbbells: 'Upper/Lower', bodyweight: 'Calisthenics Hypertrophy' },
  fat_loss:         { full_gym: 'Full Body 3x', dumbbells: 'HIIT + Weights', bodyweight: 'Bodyweight Burn' },
  strength:         { full_gym: 'Starting Strength 5x5', dumbbells: 'Dumbbell Strength', bodyweight: 'Bodyweight Strength' },
  endurance:        { full_gym: 'Cardio + Conditioning', dumbbells: 'Endurance Circuit', bodyweight: 'Run + Bodyweight' },
  general_fitness:  { full_gym: 'Full Body 3x', dumbbells: 'Full Body Dumbbell', bodyweight: 'Beginner Calisthenics' },
};

export default function Onboarding() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  // Pre-seed goal from registration so the user doesn't fill it in twice
  const [goal, setGoal] = useState(user?.fitnessGoal || '');
  const [equipment, setEquipment] = useState('');
  const [days, setDays] = useState(3);
  const [programs, setPrograms] = useState([]);
  const [recommended, setRecommended] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  // Skip if already has a program
  useEffect(() => {
    if (user?.currentProgram && user?.onboardingDone) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    API.get('/programs/seed').catch(() => {});
    API.get('/programs').then(r => setPrograms(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (goal && equipment && programs.length) {
      const name = PROGRAM_MAP[goal]?.[equipment];
      const match = programs.find(p =>
        p.goal === goal && (
          p.daysPerWeek === days ||
          Math.abs((p.daysPerWeek || 3) - days) <= 1
        )
      ) || programs.find(p => p.goal === goal) || programs[0];
      setRecommended(match);
    }
  }, [goal, equipment, days, programs]);

  const handleEnroll = async () => {
    if (!recommended) return navigate('/programs');
    setEnrolling(true);
    try {
      await API.post(`/programs/${recommended._id}/enroll`);
      updateUser({ currentProgram: recommended._id, onboardingDone: true, onboardingCompleted: true });
      toast.success(`You're enrolled in ${recommended.name}! Let's go 🔥`);
      navigate(`/workout/${recommended._id}/1/1`);
    } catch {
      toast.error('Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const totalSteps = 3;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 560 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, letterSpacing: 5, color: 'var(--accent)' }}>APEX</div>
          <div style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>Let's set you up for success</div>
        </div>

        {/* Step Progress */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: i + 1 <= step ? 'var(--accent)' : 'var(--border)',
              transition: 'background 0.4s',
            }} />
          ))}
        </div>

        <div className="card animate-in" style={{ padding: 32 }}>

          {/* STEP 1 — Goal */}
          {step === 1 && (
            <div>
              <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>STEP 1 OF 3</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Hey {firstName}, confirm your main goal</h2>
              <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>
                We've pre-selected what you chose during sign-up — change it if you like, then we'll pick the perfect program.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {GOALS.map(g => (
                  <button key={g.value} onClick={() => setGoal(g.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '14px 18px', borderRadius: 10, cursor: 'pointer',
                      border: goal === g.value ? '2px solid var(--accent)' : '2px solid var(--border)',
                      background: goal === g.value ? 'rgba(255,77,0,0.08)' : 'var(--bg3)',
                      transition: 'all 0.2s', textAlign: 'left',
                    }}>
                    <span style={{ fontSize: 28 }}>{g.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{g.label}</div>
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{g.desc}</div>
                    </div>
                    {goal === g.value && (
                      <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: 20 }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary btn-full" style={{ marginTop: 24 }}
                disabled={!goal} onClick={() => setStep(2)}>
                Continue →
              </button>
            </div>
          )}

          {/* STEP 2 — Equipment */}
          {step === 2 && (
            <div className="animate-in">
              <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>STEP 2 OF 3</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>What equipment do you have?</h2>
              <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>This makes sure your workouts are actually doable.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {EQUIPMENT.map(e => (
                  <button key={e.value} onClick={() => setEquipment(e.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '14px 18px', borderRadius: 10, cursor: 'pointer',
                      border: equipment === e.value ? '2px solid var(--accent)' : '2px solid var(--border)',
                      background: equipment === e.value ? 'rgba(255,77,0,0.08)' : 'var(--bg3)',
                      transition: 'all 0.2s', textAlign: 'left',
                    }}>
                    <span style={{ fontSize: 28 }}>{e.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{e.label}</div>
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{e.desc}</div>
                    </div>
                    {equipment === e.value && (
                      <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: 20 }}>✓</span>
                    )}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: 24 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', display: 'block', marginBottom: 12 }}>
                  How many days per week can you train?
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {DAYS.map(d => (
                    <button key={d} onClick={() => setDays(d)}
                      style={{
                        flex: 1, padding: '12px 0', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 16,
                        border: days === d ? '2px solid var(--accent)' : '2px solid var(--border)',
                        background: days === d ? 'rgba(255,77,0,0.12)' : 'var(--bg3)',
                        color: days === d ? 'var(--accent)' : 'var(--text2)',
                        transition: 'all 0.2s',
                      }}>
                      {d}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8, textAlign: 'center' }}>
                  {days <= 3 ? '✅ Great for beginners — allows full recovery' : days <= 4 ? '⚡ Solid intermediate schedule' : '🔥 Advanced — make sure to sleep and eat well'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 1 }}
                  disabled={!equipment} onClick={() => setStep(3)}>
                  See My Program →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Recommendation */}
          {step === 3 && (
            <div className="animate-in">
              <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>STEP 3 OF 3</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Your recommended program</h2>
              <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>Based on your goal and equipment, this is the best fit.</p>

              {recommended ? (
                <div style={{
                  background: 'linear-gradient(135deg, rgba(255,77,0,0.12) 0%, rgba(255,77,0,0.04) 100%)',
                  border: '2px solid rgba(255,77,0,0.4)',
                  borderRadius: 12, padding: 24, marginBottom: 20,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 4 }}>{recommended.name}</div>
                      <div style={{ color: 'var(--text2)', fontSize: 13 }}>{recommended.description?.slice(0, 110)}...</div>
                    </div>
                    <span style={{ fontSize: 32, marginLeft: 12 }}>
                      {GOALS.find(g => g.value === goal)?.icon}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                    <span className="badge badge-accent">{recommended.goal?.replace('_', ' ')}</span>
                    <span className="badge badge-blue">{recommended.durationWeeks} weeks</span>
                    <span className="badge" style={{ background: 'rgba(0,230,118,0.12)', color: 'var(--green)', border: '1px solid rgba(0,230,118,0.3)' }}>
                      {recommended.daysPerWeek || days}x / week
                    </span>
                    <span className="badge" style={{ background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border)' }}>
                      {recommended.level}
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ background: 'var(--bg3)', borderRadius: 12, padding: 24, marginBottom: 20, textAlign: 'center' }}>
                  <div className="spinner" style={{ margin: '0 auto 12px' }} />
                  <div style={{ color: 'var(--text2)' }}>Finding your perfect program...</div>
                </div>
              )}

              {/* What to expect */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>What happens next</div>
                {[
                  { icon: '1️⃣', text: "You'll be taken to your first workout right away" },
                  { icon: '📺', text: "Each exercise has a form guide link so you know exactly what to do" },
                  { icon: '🤖', text: "If you're ever confused, ask the AI Coach — it's like having a PT in your pocket" },
                  { icon: '🔥', text: "Complete workouts to build your streak and earn XP" },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 18, minWidth: 24 }}>{item.icon}</span>
                    <span style={{ fontSize: 14, color: 'var(--text2)' }}>{item.text}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 1, fontSize: 16 }}
                  onClick={handleEnroll} disabled={enrolling || !recommended}>
                  {enrolling ? <div className="spinner" /> : "🚀 Start My First Workout"}
                </button>
              </div>

              <button className="btn btn-ghost btn-full" style={{ marginTop: 8, fontSize: 13 }}
                onClick={() => { updateUser({ onboardingDone: true }); navigate('/programs'); }}>
                Let me browse programs myself →
              </button>
            </div>
          )}

        </div>

        {/* AI Coach hint */}
        <div style={{
          marginTop: 20, padding: '12px 16px', borderRadius: 10,
          background: 'rgba(77,148,255,0.08)', border: '1px solid rgba(77,148,255,0.2)',
          display: 'flex', gap: 12, alignItems: 'center',
        }}>
          <span style={{ fontSize: 22 }}>🤖</span>
          <span style={{ fontSize: 13, color: 'var(--text2)' }}>
            <strong style={{ color: 'var(--blue)' }}>AI Coach tip:</strong> If you're ever unsure about anything — diet, form, soreness — just ask the AI Coach. It's available from the sidebar any time.
          </span>
        </div>
      </div>
    </div>
  );
}
