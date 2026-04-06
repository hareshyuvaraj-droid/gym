const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  meals: [{
    name: String,
    time: String,
    foods: [{
      name: String,
      grams: Number,
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number
    }]
  }],
  totalCalories: Number,
  totalProtein: Number,
  totalCarbs: Number,
  totalFat: Number,
  waterIntake: Number, // ml
  notes: String
});

const NutritionLog = mongoose.model('NutritionLog', nutritionSchema);

// Log nutrition
router.post('/log', auth, async (req, res) => {
  try {
    const log = new NutritionLog({ user: req.user.id, ...req.body });

    // Calculate totals
    let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
    (req.body.meals || []).forEach(meal => {
      (meal.foods || []).forEach(food => {
        totalCalories += food.calories || 0;
        totalProtein += food.protein || 0;
        totalCarbs += food.carbs || 0;
        totalFat += food.fat || 0;
      });
    });

    log.totalCalories = totalCalories;
    log.totalProtein = totalProtein;
    log.totalCarbs = totalCarbs;
    log.totalFat = totalFat;

    await log.save();
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get nutrition logs
router.get('/history', auth, async (req, res) => {
  try {
    const logs = await NutritionLog.find({ user: req.user.id }).sort({ date: -1 }).limit(30);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get macros targets based on user goal
router.get('/targets', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const weight = user.weight || 75;
    let protein, carbs, fat, calories;

    switch (user.fitnessGoal) {
      case 'muscle_gain':
        calories = Math.round(weight * 33 + 300);
        protein = Math.round(weight * 2.2);
        fat = Math.round(weight * 1);
        carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
        break;
      case 'fat_loss':
        calories = Math.round(weight * 28);
        protein = Math.round(weight * 2.4);
        fat = Math.round(weight * 0.8);
        carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
        break;
      case 'strength':
        calories = Math.round(weight * 35);
        protein = Math.round(weight * 2.0);
        fat = Math.round(weight * 1.2);
        carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
        break;
      default:
        calories = Math.round(weight * 30);
        protein = Math.round(weight * 1.8);
        fat = Math.round(weight * 0.9);
        carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
    }

    res.json({ calories, protein, carbs, fat, water: Math.round(weight * 35) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
