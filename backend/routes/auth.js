const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'gymapp_secret_key_change_in_production';

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, weight, height, fitnessGoal, fitnessLevel } = req.body;

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword, age, weight, height, fitnessGoal, fitnessLevel });
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user._id, name, email, fitnessGoal, fitnessLevel, streak: 0, xp: 0 } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    // Update streak
    const today = new Date();
    const lastWorkout = user.lastWorkoutDate;
    if (lastWorkout) {
      const diffDays = Math.floor((today - lastWorkout) / (1000 * 60 * 60 * 24));
      if (diffDays > 1) user.streak = 0;
    }
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({
      token,
      user: {
        id: user._id, name: user.name, email: user.email,
        fitnessGoal: user.fitnessGoal, fitnessLevel: user.fitnessLevel,
        streak: user.streak, xp: user.xp, totalWorkouts: user.totalWorkouts,
        weight: user.weight, height: user.height, age: user.age,
        currentProgram: user.currentProgram, onboardingDone: user.onboardingDone
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get profile
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password;
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
