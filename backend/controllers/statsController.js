const User = require('../models/User');
const Pickup = require('../models/Pickup');
const Recycler = require('../models/Recycler');
const Category = require('../models/Category');
const ContactMessage = require('../models/ContactMessage');

/**
 * GET /api/stats/public
 * Environmental impact statistics and platform summary from MongoDB.
 */
const getPublicStats = async (req, res, next) => {
  try {
    const [
      totalHouseholds,
      totalCollectors,
      totalRecyclers,
      completedPickups,
      categories,
      recyclers,
    ] = await Promise.all([
      User.countDocuments({ role: 'household' }),
      User.countDocuments({ role: 'collector' }),
      Recycler.countDocuments(),
      Pickup.find({ status: 'Completed' }).select('quantity wasteCategory'),
      Category.find({ isActive: true }).sort({ name: 1 }),
      Recycler.find().select('companyName materialsAccepted address').limit(8),
    ]);

    const factorMap = new Map(categories.map((c) => [c.name, c.co2Factor || 1.8]));
    let totalKgRecycled = 0;
    let co2SavedKg = 0;

    completedPickups.forEach((p) => {
      const qty = p.quantity || 0;
      totalKgRecycled += qty;
      co2SavedKg += qty * (factorMap.get(p.wasteCategory) || 1.8);
    });

    res.json({
      stats: {
        totalKgRecycled: Math.round(totalKgRecycled * 10) / 10,
        co2SavedKg: Math.round(co2SavedKg * 10) / 10,
        completedPickupsCount: completedPickups.length,
        activeCollectors: totalCollectors,
        partnerRecyclers: totalRecyclers,
        householdsServed: totalHouseholds,
      },
      categories,
      recyclers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/stats/contact
 * Saves homepage contact inquiry to MongoDB.
 */
const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    const saved = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({
      message: 'Thank you for reaching out! Your message has been received.',
      contactMessage: saved,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/dashboard
 * Role-specific real-time MongoDB statistics.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const role = req.user.role;
    const userId = req.user._id;

    if (role === 'household') {
      const pickups = await Pickup.find({ householdId: userId });
      const totalRequests = pickups.length;
      const pendingRequests = pickups.filter((p) => p.status === 'Pending').length;
      const completedPickups = pickups.filter((p) => p.status === 'Completed').length;
      const activePickups = pickups.filter((p) =>
        ['Accepted', 'Collector Assigned', 'In Progress'].includes(p.status)
      ).length;
      const cancelledPickups = pickups.filter((p) => p.status === 'Cancelled').length;
      const totalKgRecycled = pickups
        .filter((p) => p.status === 'Completed')
        .reduce((sum, p) => sum + (p.quantity || 0), 0);

      return res.json({
        stats: {
          totalRequests,
          pendingRequests,
          completedPickups,
          activePickups,
          cancelledPickups,
          totalKgRecycled: Math.round(totalKgRecycled * 10) / 10,
        },
      });
    }

    if (role === 'collector') {
      const [availableRequests, myPickups] = await Promise.all([
        Pickup.countDocuments({ status: 'Pending', collectorId: null }),
        Pickup.find({ collectorId: userId }),
      ]);

      const acceptedRequests = myPickups.filter((p) =>
        ['Accepted', 'Collector Assigned', 'In Progress'].includes(p.status)
      ).length;
      const completedCollections = myPickups.filter((p) => p.status === 'Completed').length;
      const totalCollections = myPickups.length;
      const totalKgCollected = myPickups
        .filter((p) => p.status === 'Completed')
        .reduce((sum, p) => sum + (p.quantity || 0), 0);

      return res.json({
        stats: {
          availableRequests,
          acceptedRequests,
          completedCollections,
          totalCollections,
          totalKgCollected: Math.round(totalKgCollected * 10) / 10,
        },
      });
    }

    if (role === 'recycler') {
      const [availableMaterials, myMaterials] = await Promise.all([
        Pickup.find({ status: 'Completed', recyclingStatus: 'Available', recyclerId: null }),
        Pickup.find({ status: 'Completed', recyclerId: userId }),
      ]);

      const pendingMaterials = availableMaterials.length;
      const processedMaterials = myMaterials.filter((p) =>
        ['Accepted', 'Processing'].includes(p.recyclingStatus)
      ).length;
      const completedRecyclingRequests = myMaterials.filter(
        (p) => p.recyclingStatus === 'Completed'
      ).length;
      const totalWasteReceivedKg = myMaterials.reduce((sum, p) => sum + (p.quantity || 0), 0);
      const availableMaterialsKg = availableMaterials.reduce(
        (sum, p) => sum + (p.quantity || 0),
        0
      );

      const categoryMap = {};
      myMaterials.forEach((m) => {
        categoryMap[m.wasteCategory] = (categoryMap[m.wasteCategory] || 0) + (m.quantity || 0);
      });

      return res.json({
        stats: {
          totalWasteReceivedKg: Math.round(totalWasteReceivedKg * 10) / 10,
          pendingMaterials,
          availableMaterialsKg: Math.round(availableMaterialsKg * 10) / 10,
          processedMaterials,
          completedRecyclingRequests,
          categoryBreakdown: Object.entries(categoryMap).map(([category, kg]) => ({
            category,
            kg: Math.round(kg * 10) / 10,
          })),
        },
      });
    }

    // Admin statistics
    const [
      totalUsers,
      totalHouseholds,
      totalCollectors,
      totalRecyclers,
      allPickups,
      categories,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'household' }),
      User.countDocuments({ role: 'collector' }),
      User.countDocuments({ role: 'recycler' }),
      Pickup.find(),
      Category.find(),
    ]);

    const totalPickupRequests = allPickups.length;
    const pendingRequests = allPickups.filter((p) => p.status === 'Pending').length;
    const completedRequests = allPickups.filter((p) => p.status === 'Completed').length;
    const activeRequests = allPickups.filter((p) =>
      ['Accepted', 'Collector Assigned', 'In Progress'].includes(p.status)
    ).length;
    const cancelledRequests = allPickups.filter((p) => p.status === 'Cancelled').length;

    const factorMap = new Map(categories.map((c) => [c.name, c.co2Factor || 1.8]));
    let totalKgRecycled = 0;
    let co2SavedKg = 0;
    const categoryTotals = {};
    const statusCounts = {};

    allPickups.forEach((p) => {
      statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
      if (!categoryTotals[p.wasteCategory]) {
        categoryTotals[p.wasteCategory] = { count: 0, kg: 0 };
      }
      categoryTotals[p.wasteCategory].count += 1;
      categoryTotals[p.wasteCategory].kg += p.quantity || 0;

      if (p.status === 'Completed') {
        totalKgRecycled += p.quantity || 0;
        co2SavedKg += (p.quantity || 0) * (factorMap.get(p.wasteCategory) || 1.8);
      }
    });

    return res.json({
      stats: {
        totalUsers,
        totalHouseholds,
        totalCollectors,
        totalRecyclers,
        totalPickupRequests,
        pendingRequests,
        activeRequests,
        completedRequests,
        cancelledRequests,
        totalKgRecycled: Math.round(totalKgRecycled * 10) / 10,
        co2SavedKg: Math.round(co2SavedKg * 10) / 10,
        categoryBreakdown: Object.entries(categoryTotals).map(([category, info]) => ({
          category,
          count: info.count,
          kg: Math.round(info.kg * 10) / 10,
        })),
        statusBreakdown: statusCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStats,
  submitContactMessage,
  getDashboardStats,
};
