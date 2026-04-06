const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Program = require('../models/Program');

// Built-in programs data
const defaultPrograms = [
  {
    name: "APEX Strength Builder",
    description: "A proven 12-week powerlifting-style program focused on building raw strength in the big 3 lifts. Progressive overload every week.",
    goal: "strength",
    level: "intermediate",
    durationWeeks: 12,
    daysPerWeek: 4,
    isDefault: true,
    weeks: [
      {
        weekNumber: 1,
        theme: "Foundation Week - Build the base",
        days: [
          {
            dayNumber: 1,
            name: "Upper Power A",
            focus: "Chest & Triceps",
            isRest: false,
            warmup: ["5 min light cardio", "Arm circles 20x", "Band pull-aparts 15x", "Push-ups 10x"],
            estimatedDuration: 65,
            exercises: [
              { id: "bp1", name: "Barbell Bench Press", sets: 5, reps: "5", rest: 180, rpe: 8, muscleGroups: ["chest", "triceps", "shoulders"], isCompound: true,
                instructions: ["Set up with back slightly arched, feet flat", "Grip slightly wider than shoulder width", "Lower bar to lower chest with control", "Press explosively to lockout"],
                tips: ["Keep shoulders retracted throughout", "Leg drive helps stability", "Touch chest lightly, don't bounce"] },
              { id: "op1", name: "Overhead Press", sets: 4, reps: "6", rest: 150, rpe: 8, muscleGroups: ["shoulders", "triceps"], isCompound: true,
                instructions: ["Stand with bar at shoulder height", "Brace core, press straight up", "Lock out completely at top", "Lower with control"],
                tips: ["Don't flare elbows excessively", "Keep core tight to avoid back arch"] },
              { id: "wr1", name: "Weighted Dips", sets: 3, reps: "8-10", rest: 120, rpe: 7, muscleGroups: ["chest", "triceps"], isCompound: true,
                instructions: ["Use parallel bars", "Lean forward slightly for chest emphasis", "Lower until elbows at 90°", "Press back up to lockout"],
                tips: ["Add weight with belt once you can do 15+ bodyweight"] },
              { id: "te1", name: "Tricep Rope Pushdown", sets: 3, reps: "12-15", rest: 60, rpe: 7, muscleGroups: ["triceps"], isCompound: false,
                instructions: ["Keep elbows pinned to sides", "Push rope down and out at bottom", "Control the return"],
                tips: ["Full extension is key for tricep development"] },
              { id: "la1", name: "Lateral Raises", sets: 4, reps: "15-20", rest: 60, rpe: 6, muscleGroups: ["shoulders"], isCompound: false,
                instructions: ["Slight bend in elbows", "Raise to shoulder height", "Lead with elbows, not hands", "Control the descent"],
                tips: ["Use lighter weight with perfect form", "Slight forward lean emphasizes medial delt"] }
            ],
            cooldown: ["Chest doorway stretch 30s each side", "Shoulder cross body stretch 30s", "Tricep overhead stretch 30s"]
          },
          {
            dayNumber: 2,
            name: "Lower Power A",
            focus: "Quads & Hamstrings",
            isRest: false,
            warmup: ["5 min bike", "Leg swings 20x", "Hip circles 10x each", "Bodyweight squats 15x", "Glute bridges 15x"],
            estimatedDuration: 75,
            exercises: [
              { id: "sq1", name: "Barbell Back Squat", sets: 5, reps: "5", rest: 240, rpe: 8, muscleGroups: ["quads", "glutes", "hamstrings"], isCompound: true,
                instructions: ["Bar on traps, not neck", "Feet shoulder-width, toes slightly out", "Break at hips and knees simultaneously", "Descend until thighs parallel", "Drive through heels to stand"],
                tips: ["Keep chest up throughout", "Knees track over toes", "Take a big breath and brace before each rep"] },
              { id: "rdl1", name: "Romanian Deadlift", sets: 4, reps: "8", rest: 150, rpe: 7, muscleGroups: ["hamstrings", "glutes", "lower back"], isCompound: true,
                instructions: ["Start standing with bar at hip", "Push hips back, maintaining soft knee bend", "Lower bar along legs until hamstring stretch", "Drive hips forward to return"],
                tips: ["Feel the stretch in hamstrings, not lower back", "Bar stays close to body throughout"] },
              { id: "lp1", name: "Leg Press", sets: 3, reps: "10-12", rest: 120, rpe: 7, muscleGroups: ["quads", "glutes"], isCompound: true,
                instructions: ["High and wide foot placement for glutes", "Low foot placement for quads", "Don't lock knees at top", "Full depth without pelvis tilting"],
                tips: ["Great volume work after squats"] },
              { id: "lc1", name: "Leg Curl Machine", sets: 3, reps: "12-15", rest: 90, rpe: 7, muscleGroups: ["hamstrings"], isCompound: false,
                instructions: ["Full extension at start", "Curl until hamstrings fully contracted", "Squeeze at top", "Slow eccentric"],
                tips: ["Point toes down to hit more biceps femoris"] },
              { id: "cr1", name: "Calf Raises", sets: 4, reps: "15-20", rest: 60, rpe: 6, muscleGroups: ["calves"], isCompound: false,
                instructions: ["Full range of motion", "Pause at top and bottom", "Use standing or seated for different heads"],
                tips: ["Calves need high volume to grow"] }
            ],
            cooldown: ["Quad stretch 30s each", "Hamstring seated stretch 30s", "Pigeon pose 60s each hip"]
          },
          { dayNumber: 3, name: "Rest Day", focus: "Recovery", isRest: true, warmup: [], exercises: [], cooldown: [], estimatedDuration: 0 },
          {
            dayNumber: 4,
            name: "Upper Power B",
            focus: "Back & Biceps",
            isRest: false,
            warmup: ["Band pull-aparts 20x", "Face pulls 15x", "Shoulder circles", "Cat-cow 10x"],
            estimatedDuration: 65,
            exercises: [
              { id: "dl1", name: "Deadlift", sets: 4, reps: "4", rest: 240, rpe: 8, muscleGroups: ["back", "glutes", "hamstrings"], isCompound: true,
                instructions: ["Feet hip-width, bar over mid-foot", "Hinge and grip bar, shoulders over bar", "Big breath, brace, pull", "Keep bar close, drive hips through at top"],
                tips: ["The setup is 90% of the deadlift", "Don't jerk the bar - create tension before pulling"] },
              { id: "bb1", name: "Barbell Bent-Over Row", sets: 4, reps: "6-8", rest: 150, rpe: 8, muscleGroups: ["back", "biceps"], isCompound: true,
                instructions: ["Hinge 45° forward", "Pull bar to lower chest/upper abs", "Lead with elbows", "Squeeze lats at top"],
                tips: ["Overhand grip hits more upper back", "Underhand hits more biceps and lower lat"] },
              { id: "pu1", name: "Pull-Ups / Lat Pulldown", sets: 4, reps: "6-10", rest: 120, rpe: 8, muscleGroups: ["lats", "biceps"], isCompound: true,
                instructions: ["Start from dead hang", "Pull elbows to sides and down", "Chest to bar if possible", "Lower with control"],
                tips: ["Use lat pulldown if you can't do 6 pull-ups yet"] },
              { id: "bc1", name: "Barbell Bicep Curl", sets: 3, reps: "10-12", rest: 90, rpe: 7, muscleGroups: ["biceps"], isCompound: false,
                instructions: ["Keep elbows pinned at sides", "Full range of motion", "Squeeze at top", "Slow 3-second lower"],
                tips: ["Avoid swinging the body - isolate the bicep"] },
              { id: "fc1", name: "Face Pulls", sets: 3, reps: "15-20", rest: 60, rpe: 6, muscleGroups: ["rear delts", "upper back"], isCompound: false,
                instructions: ["Set cable at head height", "Pull to face with external rotation", "Elbows high and wide"],
                tips: ["Crucial for shoulder health - never skip this"] }
            ],
            cooldown: ["Lat stretch overhead 30s each", "Chest stretch 30s", "Bicep wall stretch 30s"]
          },
          {
            dayNumber: 5,
            name: "Lower Power B",
            focus: "Glutes & Posterior Chain",
            isRest: false,
            warmup: ["Hip circles", "Monster walks with band", "Glute bridges 20x", "Single leg RDL 10x each"],
            estimatedDuration: 65,
            exercises: [
              { id: "hbt1", name: "Hip Thrust", sets: 4, reps: "8-10", rest: 150, rpe: 8, muscleGroups: ["glutes", "hamstrings"], isCompound: true,
                instructions: ["Upper back on bench, bar on hip crease", "Drive hips up explosively", "Squeeze glutes hard at top", "Lower with control"],
                tips: ["This is the #1 exercise for glute development"] },
              { id: "bs1", name: "Bulgarian Split Squat", sets: 3, reps: "10 each", rest: 120, rpe: 8, muscleGroups: ["quads", "glutes"], isCompound: true,
                instructions: ["Rear foot elevated on bench", "Drop straight down", "Front knee tracks over toes", "Drive through front heel"],
                tips: ["One of the hardest lower body exercises - start light"] },
              { id: "se1", name: "Seated Leg Curl", sets: 3, reps: "12-15", rest: 90, rpe: 7, muscleGroups: ["hamstrings"], isCompound: false,
                instructions: ["Full extension", "Curl with control", "Pause at contraction"],
                tips: ["Seated version hits long head of hamstrings better"] },
              { id: "ab1", name: "Cable Abduction", sets: 3, reps: "15 each", rest: 60, rpe: 6, muscleGroups: ["glutes"], isCompound: false,
                instructions: ["Attach cable to ankle", "Stand sideways, kick leg out", "Control the return"],
                tips: ["Great glute medius isolation"] },
              { id: "pl1", name: "Plank", sets: 3, reps: "60s", rest: 60, rpe: 6, muscleGroups: ["core"], isCompound: false,
                instructions: ["Forearms on ground, back flat", "Squeeze everything", "Breathe steadily"],
                tips: ["Quality over duration - don't let hips sag"] }
            ],
            cooldown: ["Pigeon pose 60s", "Hamstring stretch 30s", "Hip flexor stretch 30s each"]
          },
          { dayNumber: 6, name: "Active Recovery", focus: "Light Movement", isRest: true, warmup: [], exercises: [], cooldown: [], estimatedDuration: 30 },
          { dayNumber: 7, name: "Full Rest", focus: "Sleep & Recovery", isRest: true, warmup: [], exercises: [], cooldown: [], estimatedDuration: 0 }
        ]
      }
    ]
  },
  {
    name: "SHRED Fat Loss Protocol",
    description: "High-intensity 8-week program combining resistance training with strategic cardio to maximize fat loss while preserving muscle mass.",
    goal: "fat_loss",
    level: "intermediate",
    durationWeeks: 8,
    daysPerWeek: 5,
    isDefault: true,
    weeks: [
      {
        weekNumber: 1,
        theme: "Metabolic Conditioning - Ignite the engine",
        days: [
          {
            dayNumber: 1,
            name: "Full Body Circuit A",
            focus: "Total Body Fat Burn",
            isRest: false,
            warmup: ["3 min jump rope", "Dynamic stretching", "10 bodyweight squats", "10 push-ups"],
            estimatedDuration: 55,
            exercises: [
              { id: "gs1", name: "Goblet Squat", sets: 4, reps: "12", rest: 45, rpe: 7, muscleGroups: ["quads", "glutes"], isCompound: true,
                instructions: ["Hold dumbbell at chest", "Squat deep", "Drive through heels"],
                tips: ["Short rest periods keep heart rate elevated"] },
              { id: "dbp1", name: "Dumbbell Push-up to Row", sets: 4, reps: "10 each", rest: 45, rpe: 8, muscleGroups: ["chest", "back"], isCompound: true,
                instructions: ["Start in push-up with dumbbells", "Do one push-up", "Row one dumbbell", "Alternate sides"],
                tips: ["Keep core rigid throughout"] },
              { id: "kb1", name: "Kettlebell Swing", sets: 4, reps: "20", rest: 45, rpe: 8, muscleGroups: ["glutes", "hamstrings"], isCompound: true,
                instructions: ["Hinge hard at hips", "Swing bell up to shoulder height", "Let it fall and load hips again"],
                tips: ["This is a hip hinge, not a squat"] },
              { id: "mt1", name: "Mountain Climbers", sets: 3, reps: "30s", rest: 30, rpe: 8, muscleGroups: ["core", "cardio"], isCompound: true,
                instructions: ["Plank position", "Drive knees to chest alternately", "Fast pace"],
                tips: ["Keep hips level"] },
              { id: "jl1", name: "Jump Lunges", sets: 3, reps: "10 each", rest: 60, rpe: 8, muscleGroups: ["quads", "glutes"], isCompound: true,
                instructions: ["Lunge position", "Jump and switch legs", "Land softly"],
                tips: ["Low impact version: reverse lunges if needed"] }
            ],
            cooldown: ["5 min slow walk", "Full body stretch routine 10 min"]
          }
        ]
      }
    ]
  },
  {
    name: "MASS Hypertrophy Program",
    description: "Science-based 10-week muscle building program using volume accumulation and progressive overload techniques used by elite bodybuilders.",
    goal: "muscle_gain",
    level: "intermediate",
    durationWeeks: 10,
    daysPerWeek: 5,
    isDefault: true,
    weeks: [
      {
        weekNumber: 1,
        theme: "Volume Accumulation - Build the muscle",
        days: [
          {
            dayNumber: 1,
            name: "Chest & Triceps",
            focus: "Chest Hypertrophy",
            isRest: false,
            warmup: ["Band pull-aparts 20x", "Push-ups 15x", "Shoulder rotations"],
            estimatedDuration: 70,
            exercises: [
              { id: "ibp1", name: "Incline Barbell Bench Press", sets: 4, reps: "8-10", rest: 120, rpe: 8, muscleGroups: ["upper chest", "shoulders", "triceps"], isCompound: true,
                instructions: ["Set bench to 30-45°", "Lower bar to upper chest", "Press and squeeze at top"],
                tips: ["Incline builds the upper chest shelf that looks impressive"] },
              { id: "fbp1", name: "Flat Dumbbell Press", sets: 4, reps: "10-12", rest: 90, rpe: 7, muscleGroups: ["chest"], isCompound: true,
                instructions: ["Dumbbells allow full range of motion", "Lower until good chest stretch", "Press and touch dumbbells at top"],
                tips: ["Supinate wrists at top for peak contraction"] },
              { id: "cfl1", name: "Cable Flyes", sets: 3, reps: "12-15", rest: 75, rpe: 7, muscleGroups: ["chest"], isCompound: false,
                instructions: ["Set cables at shoulder height", "Slight forward lean", "Bring hands together in arc", "Squeeze chest hard"],
                tips: ["Constant tension throughout = more growth stimulus"] },
              { id: "dk1", name: "Dips", sets: 3, reps: "10-12", rest: 90, rpe: 7, muscleGroups: ["lower chest", "triceps"], isCompound: true,
                instructions: ["Forward lean for chest emphasis", "Lower until elbows 90°", "Press to lockout"],
                tips: ["Add weight when you can do 15+"] },
              { id: "ov1", name: "Overhead Tricep Extension", sets: 3, reps: "12-15", rest: 60, rpe: 7, muscleGroups: ["triceps long head"], isCompound: false,
                instructions: ["Cable or dumbbell overhead", "Keep elbows tight", "Full extension at bottom"],
                tips: ["Overhead position emphasizes the long head for size"] }
            ],
            cooldown: ["Chest stretch 30s", "Tricep stretch 30s each arm"]
          }
        ]
      }
    ]
  },
  {
    name: "FOUNDATION Beginner Program",
    description: "Perfect for complete beginners. 8-week full-body program 3x per week that builds proper form, strength foundation, and healthy gym habits.",
    goal: "general_fitness",
    level: "beginner",
    durationWeeks: 8,
    daysPerWeek: 3,
    isDefault: true,
    weeks: [
      {
        weekNumber: 1,
        theme: "Learning the Movements",
        days: [
          {
            dayNumber: 1,
            name: "Full Body A",
            focus: "Learning the fundamentals",
            isRest: false,
            warmup: ["5 min treadmill walk", "10 arm circles each direction", "10 leg swings each leg", "10 bodyweight squats"],
            estimatedDuration: 45,
            exercises: [
              { id: "bsq1", name: "Goblet Squat", sets: 3, reps: "10", rest: 90, rpe: 6, muscleGroups: ["quads", "glutes"], isCompound: true,
                instructions: ["Hold dumbbell at chest", "Feet shoulder-width", "Sit back and down", "Drive through heels to stand"],
                tips: ["This teaches you the squat pattern safely", "Focus on form over weight"] },
              { id: "dbr1", name: "Dumbbell Row", sets: 3, reps: "10 each", rest: 90, rpe: 6, muscleGroups: ["back", "biceps"], isCompound: true,
                instructions: ["Hand and knee on bench", "Pull dumbbell to hip", "Lead with elbow", "Squeeze back at top"],
                tips: ["Think about pulling your elbow, not your hand"] },
              { id: "pup1", name: "Push-Ups", sets: 3, reps: "8-12", rest: 90, rpe: 6, muscleGroups: ["chest", "triceps"], isCompound: true,
                instructions: ["Hands slightly wider than shoulders", "Lower until chest touches floor", "Press back up", "Keep body straight throughout"],
                tips: ["Do knee push-ups if needed, that's totally fine"] },
              { id: "rdlb1", name: "Dumbbell Romanian Deadlift", sets: 3, reps: "10", rest: 90, rpe: 6, muscleGroups: ["hamstrings", "glutes"], isCompound: true,
                instructions: ["Hold dumbbells at thighs", "Push hips back", "Lower weights along legs", "Squeeze glutes to stand"],
                tips: ["Feel the stretch in your hamstrings"] },
              { id: "plk1", name: "Plank Hold", sets: 3, reps: "20-30s", rest: 60, rpe: 5, muscleGroups: ["core"], isCompound: false,
                instructions: ["Forearms on ground", "Body straight from head to heels", "Breathe steadily"],
                tips: ["Quality over duration"] }
            ],
            cooldown: ["5 min slow walk", "Major muscle group stretches", "Deep breathing 2 min"]
          }
        ]
      }
    ]
  }
];

// Seed default programs
router.get('/seed', async (req, res) => {
  try {
    await Program.deleteMany({ isDefault: true });
    const programs = await Program.insertMany(defaultPrograms);
    res.json({ message: 'Programs seeded', count: programs.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all programs
router.get('/', async (req, res) => {
  try {
    const { goal, level } = req.query;
    const filter = {};
    if (goal) filter.goal = goal;
    if (level) filter.level = level;
    const programs = await Program.find(filter).select('-weeks');
    res.json(programs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get program by ID with full workout data
router.get('/:id', async (req, res) => {
  try {
    const program = await Program.findById(req.params.id);
    if (!program) return res.status(404).json({ message: 'Program not found' });
    res.json(program);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Enroll in program
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findByIdAndUpdate(req.user.id, { currentProgram: req.params.id }, { new: true });
    res.json({ message: 'Enrolled successfully', currentProgram: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Unenroll from current program
router.post('/unenroll', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user.id, { currentProgram: null });
    res.json({ message: 'Unenrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
