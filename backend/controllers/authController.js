const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Recycler = require('../models/Recycler');

const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'greenloop_dev_secret_key';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

const formatUserResponse = (user, recyclerProfile = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  ...(recyclerProfile ? { recyclerProfile } : {}),
});

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      address,
      role,
      companyName,
      materialsAccepted,
    } = req.body;

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const allowedRoles = ['household', 'collector', 'recycler'];
    const assignedRole = allowedRoles.includes(role) ? role : 'household';

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      address,
      role: assignedRole,
    });

    let recyclerProfile = null;
    if (assignedRole === 'recycler') {
      const accepted =
        Array.isArray(materialsAccepted) && materialsAccepted.length > 0
          ? materialsAccepted
          : ['Plastic', 'Paper', 'Cardboard', 'Metal', 'Glass'];

      recyclerProfile = await Recycler.create({
        userId: user._id,
        companyName: (companyName && companyName.trim()) || name.trim(),
        email: user.email,
        phone: user.phone,
        address: user.address,
        materialsAccepted: accepted,
      });
    }

    const token = generateToken(user._id);
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: formatUserResponse(user, recyclerProfile),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'This account has been suspended by an administrator.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let recyclerProfile = null;
    if (user.role === 'recycler') {
      recyclerProfile = await Recycler.findOne({
        $or: [{ userId: user._id }, { email: user.email }],
      });
    }

    const token = generateToken(user._id);
    res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(user, recyclerProfile),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/forgot-password
 * Verifies email and registered phone number to reset password.
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email, phone, newPassword } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address' });
    }

    const normalizePhone = (val) => String(val || '').replace(/\D/g, '');
    if (normalizePhone(user.phone) !== normalizePhone(phone)) {
      return res.status(400).json({
        message: 'Phone number does not match our records for this account',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password reset successful. You can now log in with your new password.' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    let recyclerProfile = null;
    if (req.user.role === 'recycler') {
      recyclerProfile = await Recycler.findOne({
        $or: [{ userId: req.user._id }, { email: req.user.email }],
      });
    }
    res.json({ user: formatUserResponse(req.user, recyclerProfile) });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, forgotPassword, getMe };
