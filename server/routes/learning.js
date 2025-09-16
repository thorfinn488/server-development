const express = require('express');
const { body, validationResult } = require('express-validator');
const LearningModule = require('../models/LearningModule');
const UserProgress = require('../models/UserProgress');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/learning/modules
// @desc    Get all learning modules with filters
// @access  Private
router.get('/modules', auth, async (req, res) => {
  try {
    const { disasterType, ageGroup, region, difficulty, search } = req.query;
    const user = await User.findById(req.userId);
    
    let query = { isActive: true };
    
    if (disasterType) query.disasterType = disasterType;
    if (ageGroup) query.targetAgeGroup = ageGroup;
    if (region) query.region = { $in: [region, 'all'] };
    if (difficulty) query.difficultyLevel = difficulty;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const modules = await LearningModule.find(query)
      .sort({ createdAt: -1 })
      .select('-content -media -quiz -simulation');

    // Get user progress for each module
    const modulesWithProgress = await Promise.all(
      modules.map(async (module) => {
        const progress = await UserProgress.findOne({
          user: req.userId,
          module: module._id
        });
        
        return {
          ...module.toObject(),
          userProgress: progress || {
            status: 'not_started',
            progress: 0,
            score: 0,
            timeSpent: 0
          }
        };
      })
    );

    res.json({
      modules: modulesWithProgress,
      total: modulesWithProgress.length
    });
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/learning/modules/:id
// @desc    Get specific learning module with content
// @access  Private
router.get('/modules/:id', auth, async (req, res) => {
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module || !module.isActive) {
      return res.status(404).json({ message: 'Module not found' });
    }

    // Get user progress
    const progress = await UserProgress.findOne({
      user: req.userId,
      module: module._id
    });

    res.json({
      module,
      userProgress: progress || {
        status: 'not_started',
        progress: 0,
        score: 0,
        timeSpent: 0,
        attempts: 0
      }
    });
  } catch (error) {
    console.error('Get module error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/learning/modules/:id/start
// @desc    Start a learning module
// @access  Private
router.post('/modules/:id/start', auth, async (req, res) => {
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module || !module.isActive) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const user = await User.findById(req.userId);
    
    // Check prerequisites
    if (module.prerequisites.length > 0) {
      const completedPrerequisites = await UserProgress.find({
        user: req.userId,
        module: { $in: module.prerequisites },
        status: 'completed'
      });
      
      if (completedPrerequisites.length !== module.prerequisites.length) {
        return res.status(400).json({ 
          message: 'Please complete prerequisite modules first' 
        });
      }
    }

    // Create or update progress
    let progress = await UserProgress.findOne({
      user: req.userId,
      module: module._id
    });

    if (!progress) {
      progress = new UserProgress({
        user: req.userId,
        module: module._id,
        institution: user.institution,
        status: 'in_progress'
      });
    } else if (progress.status === 'not_started') {
      progress.status = 'in_progress';
    }

    progress.lastAccessedAt = new Date();
    await progress.save();

    res.json({
      message: 'Module started successfully',
      progress: {
        status: progress.status,
        progress: progress.progress,
        score: progress.score,
        timeSpent: progress.timeSpent
      }
    });
  } catch (error) {
    console.error('Start module error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/learning/modules/:id/quiz
// @desc    Submit quiz answers
// @access  Private
router.post('/modules/:id/quiz', auth, [
  body('answers').isArray().withMessage('Answers must be an array'),
  body('timeSpent').isNumeric().withMessage('Time spent must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { answers, timeSpent } = req.body;
    const module = await LearningModule.findById(req.params.id);
    
    if (!module || !module.quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const user = await User.findById(req.userId);
    let progress = await UserProgress.findOne({
      user: req.userId,
      module: module._id
    });

    if (!progress) {
      return res.status(400).json({ message: 'Please start the module first' });
    }

    // Calculate score
    let score = 0;
    const quizResults = [];
    
    module.quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) {
        score += question.points || 1;
      }
      
      quizResults.push({
        questionId: question._id,
        selectedAnswer: userAnswer,
        isCorrect,
        timeSpent: timeSpent / module.quiz.questions.length
      });
    });

    // Update progress
    progress.quizResults = quizResults;
    progress.score = Math.max(progress.score, score);
    progress.timeSpent += timeSpent;
    progress.attempts += 1;
    progress.calculateProgress();
    progress.updateStatus();
    
    await progress.save();

    // Check if quiz passed
    const passed = score >= (module.quiz.passingScore || 70);
    
    res.json({
      message: passed ? 'Quiz completed successfully' : 'Quiz completed',
      score,
      totalQuestions: module.quiz.questions.length,
      correctAnswers: quizResults.filter(r => r.isCorrect).length,
      passed,
      progress: {
        status: progress.status,
        progress: progress.progress,
        score: progress.score,
        timeSpent: progress.timeSpent
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/learning/modules/:id/simulation
// @desc    Submit simulation results
// @access  Private
router.post('/modules/:id/simulation', auth, [
  body('scenarioResults').isArray().withMessage('Scenario results must be an array'),
  body('timeSpent').isNumeric().withMessage('Time spent must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { scenarioResults, timeSpent } = req.body;
    const module = await LearningModule.findById(req.params.id);
    
    if (!module || !module.simulation) {
      return res.status(404).json({ message: 'Simulation not found' });
    }

    const user = await User.findById(req.userId);
    let progress = await UserProgress.findOne({
      user: req.userId,
      module: module._id
    });

    if (!progress) {
      return res.status(400).json({ message: 'Please start the module first' });
    }

    // Calculate simulation score
    let totalScore = 0;
    const simulationResults = [];
    
    scenarioResults.forEach((result, index) => {
      const scenario = module.simulation.scenarios[index];
      let scenarioScore = 0;
      
      result.choices.forEach((choice, choiceIndex) => {
        const correctChoice = scenario.correctPath[choiceIndex];
        if (choice === correctChoice) {
          scenarioScore += scenario.choices[choiceIndex]?.points || 1;
        }
      });
      
      totalScore += scenarioScore;
      simulationResults.push({
        scenarioId: scenario._id,
        choices: result.choices,
        score: scenarioScore,
        timeSpent: timeSpent / scenarioResults.length
      });
    });

    // Update progress
    progress.simulationResults = simulationResults;
    progress.score = Math.max(progress.score, totalScore);
    progress.timeSpent += timeSpent;
    progress.calculateProgress();
    progress.updateStatus();
    
    await progress.save();

    res.json({
      message: 'Simulation completed successfully',
      score: totalScore,
      totalScenarios: scenarioResults.length,
      progress: {
        status: progress.status,
        progress: progress.progress,
        score: progress.score,
        timeSpent: progress.timeSpent
      }
    });
  } catch (error) {
    console.error('Submit simulation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/learning/progress
// @desc    Get user's learning progress
// @access  Private
router.get('/progress', auth, async (req, res) => {
  try {
    const progress = await UserProgress.find({ user: req.userId })
      .populate('module', 'title disasterType targetAgeGroup difficultyLevel points')
      .sort({ lastAccessedAt: -1 });

    const stats = {
      totalModules: progress.length,
      completedModules: progress.filter(p => p.status === 'completed').length,
      inProgressModules: progress.filter(p => p.status === 'in_progress').length,
      totalScore: progress.reduce((sum, p) => sum + p.score, 0),
      totalTimeSpent: progress.reduce((sum, p) => sum + p.timeSpent, 0),
      averageScore: progress.length > 0 ? 
        Math.round(progress.reduce((sum, p) => sum + p.score, 0) / progress.length) : 0
    };

    res.json({
      progress,
      stats
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/learning/disaster-types
// @desc    Get available disaster types
// @access  Public
router.get('/disaster-types', (req, res) => {
  const disasterTypes = [
    { value: 'earthquake', label: 'Earthquake', icon: '🌍' },
    { value: 'flood', label: 'Flood', icon: '🌊' },
    { value: 'fire', label: 'Fire', icon: '🔥' },
    { value: 'cyclone', label: 'Cyclone', icon: '🌀' },
    { value: 'tsunami', label: 'Tsunami', icon: '🌊' },
    { value: 'landslide', label: 'Landslide', icon: '⛰️' },
    { value: 'drought', label: 'Drought', icon: '☀️' },
    { value: 'heatwave', label: 'Heatwave', icon: '🌡️' },
    { value: 'coldwave', label: 'Coldwave', icon: '❄️' }
  ];

  res.json({ disasterTypes });
});

module.exports = router;
