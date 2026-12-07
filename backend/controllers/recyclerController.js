const Pickup = require('../models/Pickup');
const Recycler = require('../models/Recycler');

const populateMaterial = (query) =>
  query
    .populate('householdId', 'name email phone address')
    .populate('collectorId', 'name email phone address')
    .populate('recyclerId', 'name email phone address');

/**
 * GET /api/recyclers/public
 * Public list of registered recycling companies for Homepage Marketplace explorer.
 */
const getPublicRecyclers = async (req, res, next) => {
  try {
    const recyclers = await Recycler.find().sort({ createdAt: -1 }).limit(20);
    res.json({ recyclers });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/recyclers/materials
 * Recycling company views available completed waste batches and its own claimed batches.
 */
const getRecyclableMaterials = async (req, res, next) => {
  try {
    const { category, recyclingStatus } = req.query;
    const filter = {
      status: 'Completed',
      $or: [
        { recyclingStatus: 'Available', recyclerId: null },
        { recyclerId: req.user._id },
      ],
    };

    if (category && category !== 'All') {
      filter.wasteCategory = category;
    }
    if (recyclingStatus && recyclingStatus !== 'All') {
      filter.recyclingStatus = recyclingStatus;
    }

    const materials = await populateMaterial(Pickup.find(filter).sort({ createdAt: -1 }));
    res.json({ materials });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/recyclers/materials/:id/accept
 * Atomically claims an available recyclable material batch for this recycling company.
 */
const acceptRecyclingMaterial = async (req, res, next) => {
  try {
    const updated = await Pickup.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'Completed',
        recyclingStatus: 'Available',
        recyclerId: null,
      },
      {
        $set: {
          recyclerId: req.user._id,
          recyclingStatus: 'Accepted',
        },
        $push: {
          statusHistory: {
            status: 'Recycling Accepted',
            updatedBy: req.user._id,
            role: req.user.role,
            note: `Material batch accepted by recycling company ${req.user.name}`,
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      const existing = await Pickup.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Recyclable material batch not found' });
      }
      return res.status(409).json({
        message: 'This material batch has already been accepted by another recycling company or is not ready.',
      });
    }

    const populated = await populateMaterial(Pickup.findById(updated._id));
    res.json({
      message: 'Recyclable material accepted for processing',
      material: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/recyclers/materials/:id/status
 * Updates processing status ('Accepted' -> 'Processing' -> 'Completed').
 */
const updateRecyclingStatus = async (req, res, next) => {
  try {
    const { recyclingStatus, note } = req.body;
    const allowed = ['Accepted', 'Processing', 'Completed'];
    if (!allowed.includes(recyclingStatus)) {
      return res.status(400).json({
        message: `Invalid recycling status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const pickup = await Pickup.findById(req.params.id);
    if (!pickup) {
      return res.status(404).json({ message: 'Material batch not found' });
    }
    if (!pickup.recyclerId || pickup.recyclerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only update material batches accepted by your company',
      });
    }

    pickup.recyclingStatus = recyclingStatus;
    pickup.statusHistory.push({
      status: `Recycling: ${recyclingStatus}`,
      updatedBy: req.user._id,
      role: req.user.role,
      note: note || `Processing status updated to ${recyclingStatus}`,
    });

    await pickup.save();
    const populated = await populateMaterial(Pickup.findById(pickup._id));

    res.json({
      message: `Processing status updated to ${recyclingStatus}`,
      material: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicRecyclers,
  getRecyclableMaterials,
  acceptRecyclingMaterial,
  updateRecyclingStatus,
};
