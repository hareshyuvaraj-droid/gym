const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: Number,
  weight: Number, // kg
  height: Number, // cm
  fitnessGoal: {
    type: String,
    enum: ['muscle_gain', 'fat_loss', 'strength', 'endurance', 'general_fitness'],
    default: 'general_fitness'
  },
  fitnessLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  currentProgram: { type: mongoose.Schema.Types.ObjectId, ref: 'Program' },
  streak: { type: Number, default: 0 },
  lastWorkoutDate: Date,
  totalWorkouts: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  onboardingDone: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
