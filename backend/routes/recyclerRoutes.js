const express = require('express');
const { body } = require('express-validator');
const {
  getPublicRecyclers,
  getRecyclableMaterials,
  acceptRecyclingMaterial,
  updateRecyclingStatus,
} = require('../controllers/recyclerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.get('/public', getPublicRecyclers);

router.get('/materials', protect, authorize('recycler', 'admin'), getRecyclableMaterials);
router.patch('/materials/:id/accept', protect, authorize('recycler'), acceptRecyclingMaterial);
router.patch(
  '/materials/:id/status',
  protect,
  authorize('recycler'),
  [
    body('recyclingStatus').trim().notEmpty().withMessage('Processing status is required'),
    validateRequest,
  ],
  updateRecyclingStatus
);

module.exports = router;
