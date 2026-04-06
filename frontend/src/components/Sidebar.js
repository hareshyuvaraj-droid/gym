import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CORE_NAV = [
  { path: '/',          icon: '⚡', label: 'Home' },
  { path: '/programs',  icon: '💪', label: 'Workout' },
  { path: '/coach',     icon: '🤖', label: 'AI Coach', badge: 'AI' },
  { path: '/profile',   icon: '👤', label: 'Profile' },
];

const ADVANCED_NAV = [
  { path: '/progress',   icon: '📈', label: 'Progress' },
  { path: '/nutrition',  icon: '🥗', label: 'Nutrition' },
  { path: '/recovery',   icon: '😴', label: 'Recovery' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isNewish = !user?.onboardingCompleted;
  const handleLogout = () => { logout(); navigate('/login'); };

  const streak = user?.streak || 0;
  const xp = user?.xp || 0;
  const level = Math.floor(xp / 500) + 1;
  const xpPct = (xp % 500) / 5;

  const streakMsg = streak === 0
    ? 'Start your first workout!'
    : streak < 3
    ? `🔥 ${streak} day${streak > 1 ? 's' : ''} — keep going!`
    : `🔥 ${streak} day streak`;

  const navStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', gap: 11,
    padding: '9px 12px', borderRadius: 'var(--radius-sm)',
    textDecoration: 'none', marginBottom: 1,
    background: isActive ? 'rgba(255,69,0,0.12)' : 'transparent',
    color: isActive ? 'var(--accent)' : 'var(--text2)',
    fontWeight: isActive ? 600 : 400,
    fontSize: 14, transition: 'all 0.15s',
    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
  });

  return (
    <>
      {/* Desktop Sidebar */}
      <aside style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, width: 248,
        background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: 3, color: 'var(--accent)' }}>APEX</div>
            <div style={{
              fontSize: 9, fontWeight: 800, letterSpacing: 1.5, color: 'var(--text3)',
              textTransform: 'uppercase', paddingBottom: 2,
            }}>v4</div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', letterSpacing: 0.5, marginTop: 1 }}>Your AI-powered gym partner</div>
        </div>

        {/* User card */}
        <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, color: 'white',
            }}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: streak === 0 ? 'var(--text3)' : 'var(--accent)', marginTop: 1 }}>{streakMsg}</div>
            </div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 700, textAlign: 'right' }}>
              <div style={{ color: 'var(--yellow)', fontSize: 14, fontFamily: 'var(--font-display)' }}>Lv{level}</div>
            </div>
          </div>

          {/* XP bar */}
          <div style={{ marginTop: 10 }}>
            {xp === 0 ? (
              <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.5 }}>⚡ Complete a workout to earn XP</div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text3)', marginBottom: 4 }}>
                  <span>{xp} XP</span>
                  <span>{500 - (xp % 500)} to Level {level + 1}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${xpPct}%` }} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
          {CORE_NAV.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}
              style={({ isActive }) => navStyle(isActive)}>
              <span style={{ fontSize: 17 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{
                  fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 4,
                  background: 'rgba(91,155,255,0.18)', color: 'var(--blue)', letterSpacing: 0.5,
                }}>{item.badge}</span>
              )}
            </NavLink>
          ))}

          {!isNewish ? (
            <>
              <div style={{ padding: '10px 12px 4px', fontSize: 10, color: 'var(--text3)', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginTop: 6 }}>
                Tools
              </div>
              {ADVANCED_NAV.map(item => (
                <NavLink key={item.path} to={item.path}
                  style={({ isActive }) => navStyle(isActive)}>
                  <span style={{ fontSize: 17 }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                </NavLink>
              ))}
            </>
          ) : (
            <div style={{
              margin: '10px 4px 0', padding: '10px 12px',
              borderRadius: 8, background: 'rgba(255,69,0,0.06)',
              border: '1px solid rgba(255,69,0,0.15)',
              fontSize: 11, color: 'var(--text3)', lineHeight: 1.5,
            }}>
              🔓 More tools unlock after onboarding
            </div>
          )}
        </nav>

        {/* Logout */}
        <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)' }}>
          <button onClick={handleLogout} className="btn btn-ghost btn-full" style={{ fontSize: 13 }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        {[
          { path: '/', icon: '⚡', label: 'Home' },
          { path: '/programs', icon: '💪', label: 'Workout' },
          { path: '/coach', icon: '🤖', label: 'Coach' },
          { path: '/progress', icon: '📈', label: 'Progress' },
          { path: '/profile', icon: '👤', label: 'Me' },
        ].map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
