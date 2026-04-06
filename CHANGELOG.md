# APEX Gym App — v4 Changelog

## What's New in v4

### Design & UI
- **DM Sans** replaces Space Grotesk — cleaner, more modern body font
- Refreshed color palette: deeper backgrounds, sharper borders, better contrast
- `card:hover` border transitions on every card
- Stat cards lift on hover (`transform: translateY(-2px)`)
- Staggered `animation-delay` on grid items for polished load-in
- Improved spacing rhythm throughout all pages

### Mobile
- **Full mobile bottom navigation bar** — 5 core tabs, fixed at bottom
- Sidebar auto-hides on screens < 768px
- All pages pad correctly for the bottom nav

### Dashboard
- **Hydration tracker** — daily cup counter (resets each day, stored in localStorage)
- **Daily motivational quote** — changes each day
- Streak badge in header when streak ≥ 3
- Combined API calls with `Promise.all` for faster load
- Loading skeleton state

### Active Workout
- **SVG ring rest timer** — animated circular countdown instead of plain number
- **Per-exercise notes field** — jot form cues or feelings mid-workout
- Notes saved alongside exercise data in the log
- Cleaner set table with tighter mobile grid
- "All done 🎉" message when 100% complete
- Better "you can finish early" hint below the finish button

### Workout Complete
- **Confetti animation** — CSS keyframe particles on completion
- Milestone banners (1st, 5th, 10th, 25th, 50th workout)
- Motivational message adapts to session duration
- Cleaner stats grid

### Profile
- **Tab layout**: Profile / Achievements / Stats
- **BMI calculator** shown when weight + height are set
- Expanded achievements to 8 (added 7-day streak, 100 workouts)
- Stats tab shows body metrics panel

### Programs
- **Search bar** — filter by name or description
- Level badges use colour-coded icons
- Clear filters button appears when any filter is active
- Empty state when search finds nothing

### AI Coach
- **Category filter chips** — filter quick prompts by topic
- 8 prompt cards (up from 6) across Beginner, Nutrition, Recovery, Form, Planning, Cardio, Progress
- Better initial context: shows last workout details in welcome message

### Auth Pages
- Subtle radial background glow on login/register
- Password confirmation validation with friendly error toast
- Better loading states with spinner + text

## Setup (unchanged)
```
cd backend  && npm install && node server.js
cd frontend && npm install && npm start
```
Copy `backend/.env.example` → `backend/.env` and set MONGO_URI + JWT_SECRET.
