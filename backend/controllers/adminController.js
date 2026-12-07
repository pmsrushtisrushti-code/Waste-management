const User = require('../models/User');
const Pickup = require('../models/Pickup');
const Recycler = require('../models/Recycler');
const Category = require('../models/Category');

/**
 * GET /api/admin/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') {
      filter.role = role;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { address: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id
 */
const updateUser = async (req, res, next) => {
  try {
    const { isActive, role, name, phone, address } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.user._id.toString() === user._id.toString() && isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (role && ['household', 'collector', 'recycler', 'admin'].includes(role)) {
      user.role = role;
    }
    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (address) user.address = address.trim();

    await user.save();
    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'recycler') {
      await Recycler.deleteOne({ $or: [{ userId: user._id }, { email: user.email }] });
    }
    await User.deleteOne({ _id: user._id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/pickups
 */
const getAllPickupsAdmin = async (req, res, next) => {
  try {
    const { status, wasteCategory } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (wasteCategory && wasteCategory !== 'All') filter.wasteCategory = wasteCategory;

    const pickups = await Pickup.find(filter)
      .populate('householdId', 'name email phone address')
      .populate('collectorId', 'name email phone address')
      .populate('recyclerId', 'name email phone address')
      .sort({ createdAt: -1 });

    res.json({ pickups });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories (Public)
 */
const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/categories
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, description, examples, co2Factor, isActive } = req.body;
    const category = await Category.create({
      name,
      description,
      examples: Array.isArray(examples) ? examples : [],
      co2Factor: Number(co2Factor || 1.8),
      isActive: typeof isActive === 'boolean' ? isActive : true,
    });
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/categories/:id
 */
const updateCategory = async (req, res, next) => {
  try {
    const { name, description, examples, co2Factor, isActive } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (name) category.name = name.trim();
    if (description) category.description = description.trim();
    if (Array.isArray(examples)) category.examples = examples;
    if (co2Factor !== undefined) category.co2Factor = Number(co2Factor);
    if (typeof isActive === 'boolean') category.isActive = isActive;

    await category.save();
    res.json({ message: 'Category updated successfully', category });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/categories/:id
 */
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUser,
  deleteUser,
  getAllPickupsAdmin,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
