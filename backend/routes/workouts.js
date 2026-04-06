const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const WorkoutLog = require('../models/WorkoutLog');
const User = require('../models/User');

// Log a completed workout
router.post('/log', auth, async (req, res) => {
  try {
    const { exercises, duration, caloriesBurned, totalVolume, mood, notes, workoutName, programId } = req.body;

    const log = new WorkoutLog({
      user: req.user.id, workoutName, exercises, duration,
      caloriesBurned, totalVolume, mood, notes, programId
    });
    await log.save();

    // Update user stats
    const user = await User.findById(req.user.id);
    user.totalWorkouts += 1;
    // XP formula: flat per-session base + duration bonus + modest volume kicker
    // Designed so a 30-min beginner session (~2000kg volume) ≈ 100 XP,
    // and a 60-min advanced session (~10000kg volume) ≈ 160 XP — not 10× more.
    const setsLogged = (exercises || []).reduce((n, ex) => n + (ex.sets || []).filter(s => s.completed).length, 0);
    user.xp += Math.floor(50 + (duration || 30) * 1.5 + setsLogged * 3);

    // Streak logic: compare PREVIOUS lastWorkoutDate before overwriting it
    const now = new Date();
    const prevDate = user.lastWorkoutDate;
    user.lastWorkoutDate = now;

    if (!prevDate) {
      // First ever workout
      user.streak = 1;
    } else {
      const todayStr = now.toDateString();
      const prevStr = prevDate.toDateString();
      if (prevStr === todayStr) {
        // Already worked out today — don't increment streak
      } else {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (prevDate >= new Date(yesterday.toDateString())) {
          user.streak = (user.streak || 0) + 1;
        } else {
          // Streak broken — reset
          user.streak = 1;
        }
      }
    }

    await user.save();

    res.json({ log, streak: user.streak, xp: user.xp });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get workout history
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const logs = await WorkoutLog.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await WorkoutLog.countDocuments({ user: req.user.id });
    res.json({ logs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get workout stats
router.get('/stats', auth, async (req, res) => {
  try {
    const logs = await WorkoutLog.find({ user: req.user.id });

    const totalVolume = logs.reduce((sum, l) => sum + (l.totalVolume || 0), 0);
    const totalCalories = logs.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);
    const avgDuration = logs.length ? logs.reduce((sum, l) => sum + (l.duration || 0), 0) / logs.length : 0;

    // Weekly stats (last 8 weeks)
    const weeklyData = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - i * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekLogs = logs.filter(l => l.date >= weekStart && l.date < weekEnd);
      weeklyData.push({
        week: `Week ${8 - i}`,
        workouts: weekLogs.length,
        volume: weekLogs.reduce((sum, l) => sum + (l.totalVolume || 0), 0)
      });
    }

    res.json({ totalVolume, totalCalories, avgDuration: Math.round(avgDuration), weeklyData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Smart "What's Next" — personalised next-session suggestions from recent history
router.get('/next-session', auth, async (req, res) => {
  try {
    const logs = await WorkoutLog.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(5);

    if (!logs.length) {
      return res.json({
        message: "Complete your first workout and I\'ll tailor your next session!",
        suggestions: [],
        recoveryStatus: null,
      });
    }

    const lastLog = logs[0];
    const daysSinceLast = Math.floor((Date.now() - new Date(lastLog.date)) / 86400000);

    const suggestions = [];
    for (const ex of (lastLog.exercises || [])) {
      const completedSets = (ex.sets || []).filter(s => s.completed && s.setType !== 'warmup' && s.reps > 0 && s.weight > 0);
      if (!completedSets.length) continue;
      const avgReps = completedSets.reduce((s, x) => s + x.reps, 0) / completedSets.length;
      const lastWeight = completedSets[completedSets.length - 1].weight;
      // Use the program's prescribed reps if stored, otherwise fall back to 10
      const target = completedSets[0].targetReps || 10;

      if (avgReps >= target) {
        const increment = lastWeight >= 60 ? 2.5 : 1.25;
        suggestions.push({ name: ex.exerciseName, action: 'increase', from: lastWeight, to: lastWeight + increment, reason: `You averaged ${Math.round(avgReps)} reps (target: ${target}) — time to add ${increment}kg` });
      } else if (avgReps < Math.ceil(target * 0.6)) {
        suggestions.push({ name: ex.exerciseName, action: 'hold', weight: lastWeight, reason: `${Math.round(avgReps)} reps vs ${target} target — stay here and nail the form first` });
      } else {
        suggestions.push({ name: ex.exerciseName, action: 'maintain', weight: lastWeight, reason: `${Math.round(avgReps)} reps — same weight, push for more reps (target: ${target})` });
      }
    }

    const recoveryStatus = daysSinceLast === 0
      ? { label: 'Just trained', color: 'yellow', advice: 'Rest today — come back tomorrow.' }
      : daysSinceLast === 1
      ? { label: 'Recovered', color: 'green', advice: "You\'re ready to train again today!" }
      : daysSinceLast <= 3
      ? { label: 'Well rested', color: 'green', advice: "Fully recovered — push a little harder today." }
      : { label: 'Been a while', color: 'blue', advice: `It\'s been ${daysSinceLast} days — ease back in with slightly lighter weights.` };

    res.json({
      lastWorkout: { name: lastLog.workoutName, date: lastLog.date, duration: lastLog.duration },
      daysSinceLast,
      recoveryStatus,
      suggestions,
      totalWorkouts: await WorkoutLog.countDocuments({ user: req.user.id }),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single workout log
router.get('/:id', auth, async (req, res) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, user: req.user.id });
    if (!log) return res.status(404).json({ message: 'Not found' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

// Smart "What's Next" — generates a personalised next-session summary from recent history