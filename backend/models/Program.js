const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  id: String,
  name: String,
  sets: Number,
  reps: String, // e.g. "8-12" or "AMRAP"
  rest: Number, // seconds
  rpe: Number, // rate of perceived exertion 1-10
  muscleGroups: [String],
  instructions: [String],
  tips: [String],
  videoUrl: String,
  isCompound: Boolean
});

const workoutDaySchema = new mongoose.Schema({
  dayNumber: Number,
  name: String,
  focus: String,
  isRest: { type: Boolean, default: false },
  warmup: [String],
  exercises: [exerciseSchema],
  cooldown: [String],
  estimatedDuration: Number // minutes
});

const weekSchema = new mongoose.Schema({
  weekNumber: Number,
  theme: String,
  days: [workoutDaySchema]
});

const programSchema = new mongoose.Schema({
  name: String,
  description: String,
  goal: { type: String, enum: ['muscle_gain', 'fat_loss', 'strength', 'endurance', 'general_fitness'] },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  durationWeeks: Number,
  daysPerWeek: Number,
  weeks: [weekSchema],
  isDefault: { type: Boolean, default: false }
});

module.exports = mongoose.model('Program', programSchema);
