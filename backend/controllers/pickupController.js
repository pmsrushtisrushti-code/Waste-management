const Pickup = require('../models/Pickup');
const { PICKUP_STATUSES } = require('../models/Pickup');

const populatePickup = (query) =>
  query
    .populate('householdId', 'name email phone address')
    .populate('collectorId', 'name email phone address')
    .populate('recyclerId', 'name email phone address');

/**
 * POST /api/pickups
 * Household creates a new waste pickup request.
 */
const createPickup = async (req, res, next) => {
  try {
    const {
      wasteCategory,
      description,
      quantity,
      address,
      pickupDate,
      timeSlot,
      phone,
      instructions,
    } = req.body;

    const pickup = await Pickup.create({
      householdId: req.user._id,
      wasteCategory,
      description,
      quantity: Number(quantity),
      address,
      pickupDate: new Date(pickupDate),
      timeSlot,
      phone,
      instructions: instructions || '',
      status: 'Pending',
      recyclingStatus: 'Not Ready',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: req.user._id,
          role: req.user.role,
          note: 'Pickup request scheduled by household',
        },
      ],
    });

    const populated = await populatePickup(Pickup.findById(pickup._id));

    res.status(201).json({
      message: 'Waste pickup scheduled successfully!',
      pickup: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pickups
 * Role-scoped pickup listing.
 */
const getPickups = async (req, res, next) => {
  try {
    const { status, wasteCategory, scope, search } = req.query;
    const filter = {};

    if (req.user.role === 'household') {
      filter.householdId = req.user._id;
    } else if (req.user.role === 'collector') {
      if (scope === 'available') {
        filter.status = 'Pending';
        filter.collectorId = null;
      } else if (scope === 'mine') {
        filter.collectorId = req.user._id;
      } else {
        filter.$or = [
          { status: 'Pending', collectorId: null },
          { collectorId: req.user._id },
        ];
      }
    } else if (req.user.role === 'recycler') {
      filter.status = 'Completed';
      if (scope === 'available') {
        filter.recyclingStatus = 'Available';
        filter.recyclerId = null;
      } else if (scope === 'mine') {
        filter.recyclerId = req.user._id;
      } else {
        filter.$or = [
          { recyclingStatus: 'Available', recyclerId: null },
          { recyclerId: req.user._id },
        ];
      }
    }

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (wasteCategory && wasteCategory !== 'All') {
      filter.wasteCategory = wasteCategory;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ description: regex }, { address: regex }, { wasteCategory: regex }],
      });
    }

    const pickups = await populatePickup(Pickup.find(filter).sort({ createdAt: -1 }));
    res.json({ pickups });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pickups/:id
 */
const getPickupById = async (req, res, next) => {
  try {
    const pickup = await populatePickup(Pickup.findById(req.params.id));
    if (!pickup) {
      return res.status(404).json({ message: 'Pickup request not found' });
    }

    const userId = req.user._id.toString();
    const isOwner = pickup.householdId?._id?.toString() === userId;
    const isAssignedCollector = pickup.collectorId?._id?.toString() === userId;
    const isAvailableForCollector =
      req.user.role === 'collector' && pickup.status === 'Pending' && !pickup.collectorId;
    const isVisibleToRecycler =
      req.user.role === 'recycler' &&
      pickup.status === 'Completed' &&
      (pickup.recyclingStatus === 'Available' || pickup.recyclerId?._id?.toString() === userId);

    if (
      req.user.role !== 'admin' &&
      !isOwner &&
      !isAssignedCollector &&
      !isAvailableForCollector &&
      !isVisibleToRecycler
    ) {
      return res.status(403).json({ message: 'Not authorized to view this pickup request' });
    }

    res.json({ pickup });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/pickups/:id/accept
 * Collector atomically accepts a pending pickup request.
 * Prevents multiple collectors from accepting the same pickup request.
 */
const acceptPickup = async (req, res, next) => {
  try {
    const updated = await Pickup.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'Pending',
        collectorId: null,
      },
      {
        $set: {
          collectorId: req.user._id,
          status: 'Accepted',
        },
        $push: {
          statusHistory: {
            status: 'Accepted',
            updatedBy: req.user._id,
            role: req.user.role,
            note: `Accepted by scrap collector ${req.user.name}`,
          },
        },
      },
      { new: true }
    );

    if (!updated) {
      const existing = await Pickup.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Pickup request not found' });
      }
      return res.status(409).json({
        message: 'This pickup request has already been accepted by another collector or is no longer pending.',
      });
    }

    const populated = await populatePickup(Pickup.findById(updated._id));
    res.json({
      message: 'Pickup request accepted successfully',
      pickup: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/pickups/:id/status
 * Updates pickup status with strict role-based transition checks.
 */
const updatePickupStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    if (!PICKUP_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Allowed: ${PICKUP_STATUSES.join(', ')}` });
    }

    const pickup = await Pickup.findById(req.params.id);
    if (!pickup) {
      return res.status(404).json({ message: 'Pickup request not found' });
    }

    const userId = req.user._id.toString();

    if (req.user.role === 'household') {
      if (pickup.householdId.toString() !== userId) {
        return res.status(403).json({ message: 'You can only update your own pickup requests' });
      }
      if (status !== 'Cancelled' || pickup.status !== 'Pending') {
        return res.status(400).json({
          message: 'Households can only cancel pickup requests that are still Pending',
        });
      }
    } else if (req.user.role === 'collector') {
      if (!pickup.collectorId || pickup.collectorId.toString() !== userId) {
        return res.status(403).json({
          message: 'You can only update pickups assigned to you',
        });
      }
      const allowedCollectorTargets = ['Accepted', 'Collector Assigned', 'In Progress', 'Completed'];
      if (!allowedCollectorTargets.includes(status)) {
        return res.status(400).json({
          message: `Collectors can update status to: ${allowedCollectorTargets.join(', ')}`,
        });
      }
      if (pickup.status === 'Completed' || pickup.status === 'Cancelled') {
        return res.status(400).json({
          message: `Cannot modify a pickup that is already ${pickup.status}`,
        });
      }
    }

    pickup.status = status;
    if (status === 'Completed' && pickup.recyclingStatus === 'Not Ready') {
      pickup.recyclingStatus = 'Available';
    }
    if (status === 'Cancelled') {
      pickup.recyclingStatus = 'Not Ready';
    }

    pickup.statusHistory.push({
      status,
      updatedBy: req.user._id,
      role: req.user.role,
      note: note || `Status updated to ${status} by ${req.user.role}`,
    });

    await pickup.save();
    const populated = await populatePickup(Pickup.findById(pickup._id));

    res.json({
      message: `Pickup status updated to ${status}`,
      pickup: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPickup,
  getPickups,
  getPickupById,
  acceptPickup,
  updatePickupStatus,
};
