const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { BodyMeasurement, PersonalRecord } = require('../models/Progress');

// Add body measurement
router.post('/measurements', auth, async (req, res) => {
  try {
    const measurement = new BodyMeasurement({ user: req.user.id, ...req.body });
    await measurement.save();
    res.json(measurement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get measurement history
router.get('/measurements', auth, async (req, res) => {
  try {
    const measurements = await BodyMeasurement.find({ user: req.user.id }).sort({ date: -1 }).limit(30);
    res.json(measurements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add/update personal record
router.post('/pr', auth, async (req, res) => {
  try {
    const { exercise, weight, reps } = req.body;
    // Calculate estimated 1RM using Epley formula
    const oneRepMax = reps === 1 ? weight : Math.round(weight * (1 + reps / 30));

    // Check if it's a new PR
    const existing = await PersonalRecord.findOne({ user: req.user.id, exercise });
    if (existing && existing.oneRepMax >= oneRepMax) {
      return res.json({ pr: existing, isNew: false });
    }

    const pr = new PersonalRecord({ user: req.user.id, exercise, weight, reps, oneRepMax });
    await pr.save();
    res.json({ pr, isNew: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all PRs
router.get('/prs', auth, async (req, res) => {
  try {
    const prs = await PersonalRecord.find({ user: req.user.id }).sort({ oneRepMax: -1 });
    res.json(prs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
