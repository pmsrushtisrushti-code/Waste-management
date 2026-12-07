const User = require('../models/User');
const Recycler = require('../models/Recycler');

/**
 * GET /api/users/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    let recyclerProfile = null;
    if (user.role === 'recycler') {
      recyclerProfile = await Recycler.findOne({
        $or: [{ userId: user._id }, { email: user.email }],
      });
    }
    res.json({ user, recyclerProfile });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, password, companyName, materialsAccepted } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (address) user.address = address.trim();
    if (password && password.length >= 6) {
      user.password = password;
    }

    await user.save();

    let recyclerProfile = null;
    if (user.role === 'recycler') {
      recyclerProfile = await Recycler.findOneAndUpdate(
        { $or: [{ userId: user._id }, { email: user.email }] },
        {
          userId: user._id,
          companyName: (companyName && companyName.trim()) || user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          ...(Array.isArray(materialsAccepted) ? { materialsAccepted } : {}),
        },
        { new: true, upsert: true }
      );
    }

    const updatedUser = user.toObject();
    delete updatedUser.password;

    res.json({
      message: 'Profile updated successfully',
      user: {
        ...updatedUser,
        ...(recyclerProfile ? { recyclerProfile } : {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
