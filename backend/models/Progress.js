const mongoose = require('mongoose');

const bodyMeasurementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  weight: Number,
  bodyFat: Number,
  chest: Number,
  waist: Number,
  hips: Number,
  biceps: Number,
  thighs: Number,
  shoulders: Number,
  notes: String
});

const personalRecordSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exercise: String,
  weight: Number,
  reps: Number,
  oneRepMax: Number, // calculated
  date: { type: Date, default: Date.now }
});

module.exports = {
  BodyMeasurement: mongoose.model('BodyMeasurement', bodyMeasurementSchema),
  PersonalRecord: mongoose.model('PersonalRecord', personalRecordSchema)
};
