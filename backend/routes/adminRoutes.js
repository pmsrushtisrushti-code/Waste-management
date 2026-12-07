const express = require('express');
const { body } = require('express-validator');
const {
  getAllUsers,
  updateUser,
  deleteUser,
  getAllPickupsAdmin,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

// Public categories endpoint mounted separately or here under /categories
router.get('/categories', getCategories);

// Protected admin endpoints
router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/pickups', getAllPickupsAdmin);

router.post(
  '/categories',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Category name is required'),
    body('description').trim().isLength({ min: 5 }).withMessage('Category description is required'),
    validateRequest,
  ],
  createCategory
);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
