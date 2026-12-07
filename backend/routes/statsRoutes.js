const express = require('express');
const { body } = require('express-validator');
const {
  getPublicStats,
  submitContactMessage,
  getDashboardStats,
} = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.get('/public', getPublicStats);
router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('subject').trim().isLength({ min: 3 }).withMessage('Subject is required'),
    body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters'),
    validateRequest,
  ],
  submitContactMessage
);
router.get('/dashboard', protect, getDashboardStats);

module.exports = router;
