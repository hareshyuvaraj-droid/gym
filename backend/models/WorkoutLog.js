const mongoose = require('mongoose');

const setSchema = new mongoose.Schema({
  reps: Number,
  weight: Number,        // kg
  duration: Number,      // seconds for time-based
  completed: { type: Boolean, default: false },
  setType: { type: String, default: 'normal' },
  targetReps: Number,    // what the program prescribed — drives increase/hold logic
});

const exerciseLogSchema = new mongoose.Schema({
  exerciseName: String,
  exerciseId: String,
  sets: [setSchema],
  notes: String
});

const workoutLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  programId: { type: mongoose.Schema.Types.ObjectId, ref: 'Program' },
  workoutName: String,
  exercises: [exerciseLogSchema],
  duration: Number, // minutes
  caloriesBurned: Number,
  totalVolume: Number, // kg * reps
  mood: { type: String, enum: ['terrible', 'bad', 'ok', 'good', 'great'] },
  notes: String,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WorkoutLog', workoutLogSchema);
