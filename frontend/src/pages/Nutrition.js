import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Common foods database - protein-focused, instant lookup
const COMMON_FOODS = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Eggs (2 large)', calories: 143, protein: 13, carbs: 1, fat: 10 },
  { name: 'Greek Yogurt (200g)', calories: 130, protein: 22, carbs: 9, fat: 0 },
  { name: 'Tuna Can (185g drained)', calories: 191, protein: 42, carbs: 0, fat: 1.8 },
  { name: 'Salmon Fillet (150g)', calories: 280, protein: 39, carbs: 0, fat: 13 },
  { name: 'Cottage Cheese (200g)', calories: 162, protein: 28, carbs: 6, fat: 2 },
  { name: 'Beef Mince 5% fat (150g)', calories: 213, protein: 36, carbs: 0, fat: 7.5 },
  { name: 'Whey Protein Shake (1 scoop)', calories: 120, protein: 25, carbs: 3, fat: 1.5 },
  { name: 'Milk (250ml)', calories: 122, protein: 8, carbs: 12, fat: 5 },
  { name: 'Oats (80g dry)', calories: 303, protein: 11, carbs: 54, fat: 5.5 },
  { name: 'White Rice (200g cooked)', calories: 260, protein: 5, carbs: 57, fat: 0.4 },
  { name: 'Banana (medium)', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Apple (medium)', calories: 72, protein: 0.4, carbs: 19, fat: 0.2 },
  { name: 'Peanut Butter (2 tbsp)', calories: 188, protein: 8, carbs: 6, fat: 16 },
  { name: 'Almonds (30g)', calories: 173, protein: 6, carbs: 6, fat: 15 },
  { name: 'Broccoli (200g)', calories: 68, protein: 5.7, carbs: 10, fat: 0.8 },
  { name: 'Sweet Potato (200g)', calories: 172, protein: 3.2, carbs: 40, fat: 0.2 },
  { name: 'Bread (2 slices wholegrain)', calories: 138, protein: 7, carbs: 24, fat: 2 },
  { name: 'Pasta (200g cooked)', calories: 262, protein: 9, carbs: 52, fat: 1.6 },
  { name: 'Tofu (150g)', calories: 120, protein: 13, carbs: 3, fat: 7 },
];

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-Workout', 'Post-Workout'];

function ProteinBar({ current, target }) {
  const pct = Math.min((current / (target || 1)) * 100, 100);
  const status = pct >= 90 ? 'hit' : pct >= 60 ? 'close' : 'low';
  const colors = { hit: 'var(--green)', close: 'var(--yellow)', low: 'var(--blue)' };
  const msgs = { hit: "✅ Protein goal hit! Great work.", close: "Almost there — one more protein source.", low: "Focus on protein at your next meal." };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
        <div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: colors[status] }}>{Math.round(current)}</span>
          <span style={{ color: 'var(--text2)', fontSize: 18 }}>g</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'var(--text2)', fontSize: 13 }}>goal: <strong style={{ color: 'var(--text)' }}>{target}g</strong></div>
          <div style={{ color: 'var(--text3)', fontSize: 12 }}>{Math.round(pct)}% of target</div>
        </div>
      </div>
      <div className="progress-bar" style={{ height: 12, marginBottom: 10 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: colors[status], borderRadius: 6, transition: 'width 0.4s' }} />
      </div>
      <div style={{ fontSize: 13, color: colors[status] }}>{msgs[status]}</div>
    </div>
  );
}

export default function Nutrition() {
  const { user } = useAuth();
  const [targets, setTargets] = useState(null);
  const [entries, setEntries] = useState([]); // flat list of {food, meal, id}
  const [search, setSearch] = useState('');
  const [selectedMeal, setSelectedMeal] = useState('Breakfast');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [custom, setCustom] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [waterMl, setWaterMl] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get('/nutrition/targets').then(r => setTargets(r.data)).catch(() => {});
  }, []);

  const filteredFoods = search.length >= 1
    ? COMMON_FOODS.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  const addFood = (food) => {
    setEntries(prev => [...prev, { ...food, meal: selectedMeal, id: Date.now() + Math.random() }]);
    setSearch('');
    toast.success(`${food.name.split('(')[0].trim()} added!`);
  };

  const addCustom = () => {
    if (!custom.name || !custom.protein) { toast.error('At minimum, enter a name and protein grams'); return; }
    addFood({
      name: custom.name,
      calories: +custom.calories || 0,
      protein: +custom.protein || 0,
      carbs: +custom.carbs || 0,
      fat: +custom.fat || 0,
    });
    setCustom({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  };

  const removeEntry = (id) => setEntries(prev => prev.filter(e => e.id !== id));

  const totals = entries.reduce((acc, e) => ({
    calories: acc.calories + (e.calories || 0),
    protein: acc.protein + (e.protein || 0),
    carbs: acc.carbs + (e.carbs || 0),
    fat: acc.fat + (e.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const saveDiary = async () => {
    setSaving(true);
    try {
      const meals = MEALS.map(name => ({
        name,
        foods: entries.filter(e => e.meal === name).map(e => ({
          name: e.name, calories: e.calories, protein: e.protein, carbs: e.carbs, fat: e.fat,
        }))
      })).filter(m => m.foods.length > 0);
      await API.post('/nutrition/log', { meals, waterIntake: waterMl, ...totals });
      toast.success('Nutrition saved! 🥗');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const mealGroups = MEALS.map(name => ({
    name,
    items: entries.filter(e => e.meal === name),
  })).filter(m => m.items.length > 0);

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <div className="page-title" style={{ marginBottom: 4 }}>NUTRITION</div>
        <p style={{ color: 'var(--text2)' }}>Fuel your performance</p>
      </div>

      {/* Protein — the hero metric */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(77,148,255,0.08) 0%, var(--surface) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>💪 Protein Today</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', background: 'var(--bg3)', padding: '4px 10px', borderRadius: 20 }}>
            #1 thing that matters
          </div>
        </div>
        <ProteinBar current={totals.protein} target={targets?.protein || 150} />

        {/* Why protein matters — beginner tip */}
        <div style={{
          marginTop: 16, padding: '12px 14px', borderRadius: 8,
          background: 'rgba(77,148,255,0.06)', border: '1px solid rgba(77,148,255,0.15)',
          fontSize: 13, color: 'var(--text2)', lineHeight: 1.5,
        }}>
          <strong style={{ color: 'var(--blue)' }}>Why protein?</strong> It's the building block for muscle. Aim for roughly{' '}
          <strong style={{ color: 'var(--text)' }}>{user?.weight ? `${user.weight * 2}g` : '150–200g'} per day</strong>.
          The rest (carbs, fat) matters less — just hit your protein and you're 80% of the way there.
          <Link to="/coach" style={{ color: 'var(--blue)', marginLeft: 6 }}>Ask AI Coach for your exact target →</Link>
        </div>
      </div>

      {/* Secondary macros — collapsed by default */}
      <div style={{ marginBottom: 24 }}>
        <button
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 12 }}
          onClick={() => setShowAdvanced(v => !v)}
        >
          {showAdvanced ? '▲ Hide' : '▼ Show'} Calories, Carbs Calories & Full Macros Fat (optional tracking)
        </button>
        {showAdvanced && (
          <div className="card animate-in">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { label: 'Calories', val: Math.round(totals.calories), target: targets?.calories, unit: 'kcal', color: 'var(--accent)' },
                { label: 'Protein', val: Math.round(totals.protein), target: targets?.protein, unit: 'g', color: 'var(--blue)' },
                { label: 'Carbs', val: Math.round(totals.carbs), target: targets?.carbs, unit: 'g', color: 'var(--yellow)' },
                { label: 'Fat', val: Math.round(totals.fat), target: targets?.fat, unit: 'g', color: 'var(--green)' },
              ].map(m => (
                <div key={m.label} style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: m.color }}>{m.val}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{m.unit}</div>
                  {m.target && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>/ {m.target} goal</div>}
                  <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Food search + add */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title">Add Food</div>

        {/* Meal picker */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {MEALS.map(m => (
            <button key={m} onClick={() => setSelectedMeal(m)}
              className={`btn btn-sm ${selectedMeal === m ? 'btn-primary' : 'btn-ghost'}`}>
              {m}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            className="input"
            placeholder="🔍 Search foods — e.g. chicken, eggs, rice..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoComplete="off"
          />
          {filteredFoods.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '0 0 10px 10px', maxHeight: 260, overflowY: 'auto',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            }}>
              {filteredFoods.map((food, i) => (
                <div key={i}
                  onClick={() => addFood(food)}
                  style={{
                    padding: '10px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', borderBottom: '1px solid var(--border)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: 14 }}>{food.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                    <span style={{ color: 'var(--blue)', fontWeight: 600 }}>{food.protein}g protein</span>
                    {' · '}{food.calories} kcal
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick-add common foods */}
        {!search && (
          <div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
              Quick Add — High Protein
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COMMON_FOODS.filter(f => f.protein >= 20).slice(0, 6).map((food, i) => (
                <button key={i} onClick={() => addFood(food)}
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: 12 }}>
                  + {food.name.split('(')[0].trim()}
                  <span style={{ color: 'var(--blue)', marginLeft: 4 }}>{food.protein}g P</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom entry (expandable) */}
        <details style={{ marginTop: 16 }}>
          <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--text2)', userSelect: 'none' }}>
            + Add something not in the list
          </summary>
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 10 }}>
            {[
              { key: 'name', label: 'Food Name', placeholder: 'My Food' },
              { key: 'protein', label: 'Protein (g) *', placeholder: '30' },
              { key: 'calories', label: 'Calories', placeholder: '200' },
              { key: 'carbs', label: 'Carbs (g)', placeholder: '0' },
              { key: 'fat', label: 'Fat (g)', placeholder: '5' },
            ].map(f => (
              <div key={f.key}>
                <label className="label" style={{ fontSize: 11 }}>{f.label}</label>
                <input className="input" placeholder={f.placeholder} value={custom[f.key]}
                  style={{ padding: '8px 12px' }}
                  onChange={e => setCustom(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={addCustom}>
            + Add Custom Food
          </button>
        </details>
      </div>

      {/* Water */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title">💧 Water</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14, lineHeight: 1.5 }}>
            Staying hydrated speeds up recovery and reduces muscle soreness. On training days, aim for 2.5–3.5L (more if you sweat a lot). Not sure? Just drink when you're thirsty — that's a great start.
          </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ textAlign: 'center', minWidth: 80 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--blue)' }}>{waterMl}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>ml today</div>
          </div>
          <div style={{ flex: 1 }}>
            <div className="progress-bar" style={{ height: 8, marginBottom: 10 }}>
              <div style={{ height: '100%', width: `${Math.min((waterMl / (targets?.water || 2500)) * 100, 100)}%`, background: 'var(--blue)', borderRadius: 4, transition: 'width 0.3s' }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[250, 500, 750].map(ml => (
                <button key={ml} className="btn btn-secondary btn-sm" onClick={() => setWaterMl(w => w + ml)}>+{ml}ml</button>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setWaterMl(0)}>Reset</button>
            </div>
          </div>
        </div>
      </div>

      {/* Today's food log */}
      {mealGroups.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">Today's Log</div>
          {mealGroups.map(group => (
            <div key={group.name} style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 13, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
                {group.name}
              </div>
              {group.items.map(item => (
                <div key={item.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13,
                }}>
                  <span style={{ color: 'var(--text)' }}>{item.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: 'var(--blue)', fontWeight: 600 }}>{item.protein}g P</span>
                    <span style={{ color: 'var(--text3)' }}>{item.calories} kcal</span>
                    <button onClick={() => removeEntry(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0', borderTop: '2px solid var(--border)', marginTop: 8,
          }}>
            <span style={{ fontWeight: 700 }}>Total</span>
            <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
              <span><strong style={{ color: 'var(--blue)' }}>{Math.round(totals.protein)}g</strong> protein</span>
              <span style={{ color: 'var(--text3)' }}>{Math.round(totals.calories)} kcal</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={saveDiary} disabled={saving}>
            {saving ? <div className="spinner" /> : '💾 Save Today\'s Nutrition'}
          </button>
        </div>
      )}

      {/* Empty state */}
      {entries.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
          <div style={{ marginBottom: 8 }}>Nothing logged yet today.</div>
          <div style={{ fontSize: 13 }}>Search for a food above, or tap a quick-add button.</div>
        </div>
      )}
    </div>
  );
}
