# APEX GYM PRO — Full Stack Gym App

## Stack
- **Frontend**: React 18, React Router, Recharts, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)

## Features
- 🔐 JWT Authentication + User Profiles
- 💪 4 Built-in Workout Programs (Strength, Fat Loss, Muscle Gain, Beginner)
- 🏋️ Active Workout Tracker with rest timers + set logging
- 📊 Progress tracking (body measurements, weight charts)
- 🏆 Personal Records (auto-calculated 1RM)
- 🥩 Nutrition diary with auto macro targets based on your goal
- 💧 Water intake tracker
- ⚡ XP + Level system + Streak tracking
- 🏅 Achievements system

---

## Quick Start

### 1. Install MongoDB
- macOS: `brew install mongodb-community && brew services start mongodb-community`
- Windows: Download from https://www.mongodb.com/try/download/community
- Or use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas

### 2. Setup Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET
npm install
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm start
```

### 4. Seed Programs
After starting backend, visit:
```
http://localhost:5000/api/programs/seed
```
This loads the 4 built-in workout programs.

### 5. Open App
```
http://localhost:3000
```

---

## Environment Variables (backend/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/gymapp
JWT_SECRET=change_this_to_a_random_secret_key
NODE_ENV=development
```

---

## App Flow
1. **Register** → Set your goal + level
2. **Browse Programs** → Enroll in one
3. **Start Workout** → Log sets/reps in real-time with rest timers
4. **Track Progress** → Log body measurements, see weight chart
5. **Log Nutrition** → Track macros based on your goal
6. **Level Up** → Earn XP, build streaks, unlock achievements

---

## Deployment
- Backend: Railway, Render, Heroku, or any Node.js host
- Frontend: Vercel, Netlify (set `REACT_APP_API_URL` to your backend URL)
- Database: MongoDB Atlas (free tier works great)
