const express = require('express');
const { body } = require('express-validator');
const {
  createPickup,
  getPickups,
  getPickupById,
  acceptPickup,
  updatePickupStatus,
} = require('../controllers/pickupController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('household'),
  [
    body('wasteCategory').trim().notEmpty().withMessage('Waste category is required'),
    body('description').trim().isLength({ min: 3 }).withMessage('Please describe the recyclable waste'),
    body('quantity')
      .isFloat({ min: 0.5, max: 10000 })
      .withMessage('Estimated quantity must be between 0.5 and 10,000 kg'),
    body('address').trim().isLength({ min: 5 }).withMessage('Pickup address is required'),
    body('pickupDate').isISO8601().withMessage('Valid preferred pickup date is required'),
    body('timeSlot').trim().notEmpty().withMessage('Preferred time slot is required'),
    body('phone').trim().isLength({ min: 7 }).withMessage('Contact number is required'),
    validateRequest,
  ],
  createPickup
);

router.get('/', getPickups);
router.get('/:id', getPickupById);
router.patch('/:id/accept', authorize('collector'), acceptPickup);
router.patch(
  '/:id/status',
  authorize('household', 'collector', 'admin'),
  [
    body('status').trim().notEmpty().withMessage('New status is required'),
    validateRequest,
  ],
  updatePickupStatus
);

module.exports = router;
