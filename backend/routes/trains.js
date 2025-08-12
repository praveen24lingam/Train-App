const express = require('express');
const { body, query, validationResult } = require('express-validator');

const Train = require('../models/Train');
const Station = require('../models/Station');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/trains
// @desc    Get all trains with pagination and filtering
// @access  Public
router.get('/', 
  optionalAuth,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().trim(),
    query('type').optional().isIn(['express', 'passenger', 'rajdhani', 'shatabdi', 'duronto', 'garib_rath', 'jan_shatabdi', 'superfast']),
    query('zone').optional().trim(),
    query('status').optional().isIn(['on_time', 'delayed', 'cancelled', 'diverted', 'terminated']),
    query('sortBy').optional().isIn(['popularity', 'punctuality', 'name', 'number']),
    query('sortOrder').optional().isIn(['asc', 'desc'])
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        page = 1,
        limit = 20,
        search,
        type,
        zone,
        status,
        sortBy = 'popularity',
        sortOrder = 'desc'
      } = req.query;

      // Build query
      const query = {};
      
      if (search) {
        query.$or = [
          { number: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
          { 'source.name': { $regex: search, $options: 'i' } },
          { 'destination.name': { $regex: search, $options: 'i' } },
          { 'source.code': { $regex: search, $options: 'i' } },
          { 'destination.code': { $regex: search, $options: 'i' } }
        ];
      }

      if (type) query.type = type;
      if (zone) query.zone = zone;
      if (status) query['currentStatus.status'] = status;

      // Build sort
      const sortOptions = {};
      switch (sortBy) {
        case 'popularity':
          sortOptions['analytics.popularityScore'] = sortOrder === 'asc' ? 1 : -1;
          break;
        case 'punctuality':
          sortOptions['analytics.punctualityScore'] = sortOrder === 'asc' ? 1 : -1;
          break;
        case 'name':
          sortOptions.name = sortOrder === 'asc' ? 1 : -1;
          break;
        case 'number':
          sortOptions.number = sortOrder === 'asc' ? 1 : -1;
          break;
        default:
          sortOptions['analytics.popularityScore'] = -1;
      }

      const skip = (page - 1) * limit;

      const [trains, total] = await Promise.all([
        Train.find(query)
          .sort(sortOptions)
          .skip(skip)
          .limit(limit)
          .exec(),
        Train.countDocuments(query)
      ]);

      // Increment search count for searched trains if user is authenticated
      if (search && req.user) {
        const trainNumbers = trains.map(train => train.number);
        await Train.updateMany(
          { number: { $in: trainNumbers } },
          { 
            $inc: { 'analytics.searchCount': 1 },
            $set: { 'analytics.lastSearched': new Date() }
          }
        );
      }

      res.json({
        success: true,
        data: {
          trains,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit
          }
        }
      });
    } catch (error) {
      console.error('Get trains error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

// @route   GET /api/trains/search
// @desc    Advanced train search
// @access  Public
router.get('/search',
  optionalAuth,
  [
    query('q').notEmpty().withMessage('Search query is required').trim(),
    query('from').optional().trim(),
    query('to').optional().trim(),
    query('date').optional().isISO8601(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { q, from, to, limit = 20 } = req.query;

      let trains = [];

      // If from and to stations are provided, search by route
      if (from && to) {
        trains = await Train.findTrainsBetweenStations(from.toUpperCase(), to.toUpperCase())
          .limit(limit);
      } else {
        // General search
        trains = await Train.searchTrains(q).limit(limit);
      }

      // Increment search count if user is authenticated
      if (req.user && trains.length > 0) {
        const trainNumbers = trains.map(train => train.number);
        await Train.updateMany(
          { number: { $in: trainNumbers } },
          { 
            $inc: { 'analytics.searchCount': 1 },
            $set: { 'analytics.lastSearched': new Date() }
          }
        );
      }

      res.json({
        success: true,
        data: { trains }
      });
    } catch (error) {
      console.error('Train search error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

// @route   GET /api/trains/:trainNumber
// @desc    Get train by number
// @access  Public
router.get('/:trainNumber', optionalAuth, async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const train = await Train.findOne({ number: trainNumber });
    if (!train) {
      return res.status(404).json({
        success: false,
        message: 'Train not found'
      });
    }

    // Increment search count if user is authenticated
    if (req.user) {
      await train.incrementSearchCount();
    }

    res.json({
      success: true,
      data: { train }
    });
  } catch (error) {
    console.error('Get train error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/trains/:trainNumber/route
// @desc    Get train route details
// @access  Public
router.get('/:trainNumber/route', async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const train = await Train.findOne({ number: trainNumber })
      .select('number name route currentStatus');

    if (!train) {
      return res.status(404).json({
        success: false,
        message: 'Train not found'
      });
    }

    res.json({
      success: true,
      data: {
        trainNumber: train.number,
        trainName: train.name,
        route: train.route,
        currentStatus: train.currentStatus
      }
    });
  } catch (error) {
    console.error('Get train route error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/trains/:trainNumber/live
// @desc    Get live tracking data for train
// @access  Public
router.get('/:trainNumber/live', optionalAuth, async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const train = await Train.findOne({ number: trainNumber });
    if (!train) {
      return res.status(404).json({
        success: false,
        message: 'Train not found'
      });
    }

    // Increment tracking count if user is authenticated
    if (req.user) {
      train.analytics.trackingCount += 1;
      await train.save();
    }

    const liveData = {
      trainNumber: train.number,
      trainName: train.name,
      currentStatus: train.currentStatus,
      nextStations: train.getNextStations(train.currentStatus.currentStation?.code, 3),
      previousStations: train.getPreviousStations(train.currentStatus.currentStation?.code, 3),
      alerts: train.alerts.filter(alert => 
        !alert.validTill || alert.validTill > new Date()
      ).slice(0, 5),
      lastUpdated: train.currentStatus.lastUpdated
    };

    res.json({
      success: true,
      data: liveData
    });
  } catch (error) {
    console.error('Get live tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/trains/:trainNumber/alerts
// @desc    Get train alerts
// @access  Public
router.get('/:trainNumber/alerts', async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const train = await Train.findOne({ number: trainNumber })
      .select('number name alerts');

    if (!train) {
      return res.status(404).json({
        success: false,
        message: 'Train not found'
      });
    }

    // Filter active alerts
    const activeAlerts = train.alerts.filter(alert => 
      !alert.validTill || alert.validTill > new Date()
    );

    res.json({
      success: true,
      data: {
        trainNumber: train.number,
        trainName: train.name,
        alerts: activeAlerts
      }
    });
  } catch (error) {
    console.error('Get train alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/trains/popular
// @desc    Get popular trains
// @access  Public
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const trains = await Train.find()
      .sort({ 'analytics.popularityScore': -1 })
      .limit(parseInt(limit))
      .select('number name source destination analytics');

    res.json({
      success: true,
      data: { trains }
    });
  } catch (error) {
    console.error('Get popular trains error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/trains/:trainNumber/track
// @desc    Start tracking a train (for authenticated users)
// @access  Private
router.post('/:trainNumber/track', authenticateToken, async (req, res) => {
  try {
    const { trainNumber } = req.params;
    const userId = req.user.userId;

    const train = await Train.findOne({ number: trainNumber });
    if (!train) {
      return res.status(404).json({
        success: false,
        message: 'Train not found'
      });
    }

    // Add to user's favorite trains if not already added
    await req.user.user.addFavoriteTrain({
      trainNumber: train.number,
      trainName: train.name,
      route: `${train.source.code} → ${train.destination.code}`
    });

    // Increment tracking count
    train.analytics.trackingCount += 1;
    await train.save();

    res.json({
      success: true,
      message: 'Train tracking started',
      data: {
        trainNumber: train.number,
        trainName: train.name
      }
    });
  } catch (error) {
    console.error('Start tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
