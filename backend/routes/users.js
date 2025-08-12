const express = require('express');
const { body, validationResult } = require('express-validator');

const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/favorites
// @desc    Get user's favorite trains
// @access  Private
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('favoriteTrains');

    res.json({
      success: true,
      data: {
        favorites: user.favoriteTrains
      }
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/users/favorites
// @desc    Add train to favorites
// @access  Private
router.post('/favorites',
  authenticateToken,
  [
    body('trainNumber').notEmpty().withMessage('Train number is required'),
    body('trainName').notEmpty().withMessage('Train name is required'),
    body('route').optional().trim()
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

      const { trainNumber, trainName, route } = req.body;

      const user = await User.findById(req.user.userId);
      await user.addFavoriteTrain({
        trainNumber,
        trainName,
        route: route || `${trainNumber} Route`
      });

      res.json({
        success: true,
        message: 'Train added to favorites',
        data: {
          favorites: user.favoriteTrains
        }
      });
    } catch (error) {
      console.error('Add favorite error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

// @route   DELETE /api/users/favorites/:trainNumber
// @desc    Remove train from favorites
// @access  Private
router.delete('/favorites/:trainNumber', authenticateToken, async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const user = await User.findById(req.user.userId);
    await user.removeFavoriteTrain(trainNumber);

    res.json({
      success: true,
      message: 'Train removed from favorites',
      data: {
        favorites: user.favoriteTrains
      }
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/users/history
// @desc    Get user's travel history
// @access  Private
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('travelHistory');

    res.json({
      success: true,
      data: {
        history: user.travelHistory
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/users/notifications
// @desc    Get user notifications
// @access  Private
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('notifications');

    res.json({
      success: true,
      data: {
        notifications: user.notifications
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/users/notifications/:notificationId/read
// @desc    Mark notification as read
// @access  Private
router.put('/notifications/:notificationId/read', authenticateToken, async (req, res) => {
  try {
    const { notificationId } = req.params;

    const user = await User.findById(req.user.userId);
    await user.markNotificationRead(notificationId);

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences',
  authenticateToken,
  [
    body('notifications.email').optional().isBoolean(),
    body('notifications.push').optional().isBoolean(),
    body('notifications.sms').optional().isBoolean(),
    body('defaultStations.departure').optional().trim(),
    body('defaultStations.arrival').optional().trim(),
    body('theme').optional().isIn(['light', 'dark']),
    body('language').optional().trim()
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

      const user = await User.findById(req.user.userId);
      
      const {
        notifications,
        defaultStations,
        theme,
        language
      } = req.body;

      if (notifications) {
        if (notifications.email !== undefined) {
          user.preferences.notifications.email = notifications.email;
        }
        if (notifications.push !== undefined) {
          user.preferences.notifications.push = notifications.push;
        }
        if (notifications.sms !== undefined) {
          user.preferences.notifications.sms = notifications.sms;
        }
      }

      if (defaultStations) {
        if (defaultStations.departure !== undefined) {
          user.preferences.defaultStations.departure = defaultStations.departure;
        }
        if (defaultStations.arrival !== undefined) {
          user.preferences.defaultStations.arrival = defaultStations.arrival;
        }
      }

      if (theme !== undefined) user.preferences.theme = theme;
      if (language !== undefined) user.preferences.language = language;

      await user.save();

      res.json({
        success: true,
        message: 'Preferences updated successfully',
        data: {
          preferences: user.preferences
        }
      });
    } catch (error) {
      console.error('Update preferences error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
);

module.exports = router;
