require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const User = require('./models/User');
const Pickup = require('./models/Pickup');
const Recycler = require('./models/Recycler');
const Category = require('./models/Category');

const DEFAULT_CATEGORIES = [
  {
    name: 'Plastic',
    description: 'PET bottles, HDPE containers, packaging films, and clean household plastics.',
    examples: ['Water bottles', 'Milk jugs', 'Detergent containers', 'Food tubs'],
    co2Factor: 2.1,
    isActive: true,
  },
  {
    name: 'Paper',
    description: 'Newspapers, office sheets, magazines, notebooks, and clean paper products.',
    examples: ['Newspapers', 'Office paper', 'Magazines', 'Envelopes'],
    co2Factor: 1.4,
    isActive: true,
  },
  {
    name: 'Cardboard',
    description: 'Corrugated shipping boxes, packaging cartons, and flattened paperboard.',
    examples: ['Delivery boxes', 'Cereal cartons', 'Shoe boxes', 'Moving cartons'],
    co2Factor: 1.6,
    isActive: true,
  },
  {
    name: 'Metal',
    description: 'Aluminum beverage cans, tin food cans, scrap iron, copper, and steel items.',
    examples: ['Soda cans', 'Tin cans', 'Aluminum foil', 'Scrap steel'],
    co2Factor: 4.5,
    isActive: true,
  },
  {
    name: 'Glass',
    description: 'Clear, green, and amber glass bottles and jars sorted for cullet processing.',
    examples: ['Beverage bottles', 'Sauce jars', 'Glass containers'],
    co2Factor: 0.9,
    isActive: true,
  },
  {
    name: 'Electronic Waste',
    description: 'Discarded electronics, cables, circuit boards, small appliances, and batteries.',
    examples: ['Old laptops', 'Chargers & cables', 'Keyboards', 'Mobile phones'],
    co2Factor: 3.8,
    isActive: true,
  },
  {
    name: 'Organic Waste',
    description: 'Compostable kitchen scraps, garden trimmings, leaves, and biodegradable matter.',
    examples: ['Fruit & veggie peels', 'Coffee grounds', 'Yard trimmings'],
    co2Factor: 0.8,
    isActive: true,
  },
  {
    name: 'Mixed Waste',
    description: 'Pre-sorted dry recyclable bundles containing multiple material streams.',
    examples: ['Dry household recyclables', 'Mixed packaging', 'Bulk cleanout'],
    co2Factor: 1.5,
    isActive: true,
  },
];

const ensureDefaultCategories = async () => {
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
  }
};

const seedSampleData = async () => {
  await ensureDefaultCategories();

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Database already contains users. Skipping demo user/pickup seeding.');
    return;
  }

  const admin = await User.create({
    name: 'GreenLoop Admin',
    email: 'admin@greenloop.com',
    phone: '+1 555-0100',
    password: 'Password123!',
    address: '100 Eco Plaza, Green City',
    role: 'admin',
  });

  const household1 = await User.create({
    name: 'Maya Lin',
    email: 'maya@greenloop.com',
    phone: '+1 555-0101',
    password: 'Password123!',
    address: '42 Maple Leaf Avenue, Apt 3B, Green City',
    role: 'household',
  });

  const household2 = await User.create({
    name: 'Liam Carter',
    email: 'liam@greenloop.com',
    phone: '+1 555-0102',
    password: 'Password123!',
    address: '18 Cedar Ridge Lane, Green City',
    role: 'household',
  });

  const collector1 = await User.create({
    name: 'Carlos Rivera',
    email: 'collector@greenloop.com',
    phone: '+1 555-0201',
    password: 'Password123!',
    address: '75 Greenway Depot, Green City',
    role: 'collector',
  });

  const recyclerUser1 = await User.create({
    name: 'EcoCycle Materials Ltd.',
    email: 'recycler@greenloop.com',
    phone: '+1 555-0301',
    password: 'Password123!',
    address: '500 Industrial Recovery Park, Green City',
    role: 'recycler',
  });

  const recyclerUser2 = await User.create({
    name: 'TerraTech E-Waste & Metals',
    email: 'terratech@greenloop.com',
    phone: '+1 555-0302',
    password: 'Password123!',
    address: '820 Circular Way, Green City',
    role: 'recycler',
  });

  await Recycler.create([
    {
      userId: recyclerUser1._id,
      companyName: 'EcoCycle Materials Ltd.',
      email: recyclerUser1.email,
      phone: recyclerUser1.phone,
      address: recyclerUser1.address,
      materialsAccepted: ['Plastic', 'Paper', 'Cardboard', 'Glass'],
    },
    {
      userId: recyclerUser2._id,
      companyName: 'TerraTech E-Waste & Metals',
      email: recyclerUser2.email,
      phone: recyclerUser2.phone,
      address: recyclerUser2.address,
      materialsAccepted: ['Metal', 'Electronic Waste', 'Mixed Waste'],
    },
  ]);

  const tomorrow = new Date(Date.now() + 86400000);
  const nextWeek = new Date(Date.now() + 3 * 86400000);
  const yesterday = new Date(Date.now() - 86400000);

  await Pickup.create([
    {
      householdId: household1._id,
      wasteCategory: 'Plastic',
      description: 'Sorted PET water bottles and clean HDPE milk jugs (3 bags)',
      quantity: 12.5,
      address: household1.address,
      pickupDate: tomorrow,
      timeSlot: '08:00 AM - 11:00 AM',
      phone: household1.phone,
      instructions: 'Bags are placed neatly beside the main porch gate.',
      status: 'Pending',
      recyclingStatus: 'Not Ready',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: household1._id,
          role: 'household',
          note: 'Pickup scheduled by household',
        },
      ],
    },
    {
      householdId: household2._id,
      wasteCategory: 'Electronic Waste',
      description: 'Two broken monitors, old router, and assorted charging cables',
      quantity: 18,
      address: household2.address,
      pickupDate: nextWeek,
      timeSlot: '11:00 AM - 02:00 PM',
      phone: household2.phone,
      instructions: 'Ring doorbell on arrival.',
      status: 'Pending',
      recyclingStatus: 'Not Ready',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: household2._id,
          role: 'household',
          note: 'Pickup scheduled by household',
        },
      ],
    },
    {
      householdId: household1._id,
      collectorId: collector1._id,
      wasteCategory: 'Cardboard',
      description: 'Flattened moving cartons and corrugated delivery boxes',
      quantity: 24,
      address: household1.address,
      pickupDate: tomorrow,
      timeSlot: '02:00 PM - 05:00 PM',
      phone: household1.phone,
      instructions: 'Bundled with twine near driveway.',
      status: 'In Progress',
      recyclingStatus: 'Not Ready',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: household1._id,
          role: 'household',
          note: 'Pickup scheduled by household',
        },
        {
          status: 'Accepted',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'Accepted by Carlos Rivera',
        },
        {
          status: 'Collector Assigned',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'Collector van assigned',
        },
        {
          status: 'In Progress',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'En route to pickup address',
        },
      ],
    },
    {
      householdId: household1._id,
      collectorId: collector1._id,
      wasteCategory: 'Metal',
      description: 'Crushed aluminum cans and clean tin food containers',
      quantity: 15,
      address: household1.address,
      pickupDate: yesterday,
      timeSlot: '08:00 AM - 11:00 AM',
      phone: household1.phone,
      instructions: 'Stored in blue recycling bin.',
      status: 'Completed',
      recyclingStatus: 'Available',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: household1._id,
          role: 'household',
          note: 'Pickup scheduled by household',
        },
        {
          status: 'Accepted',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'Accepted by Carlos Rivera',
        },
        {
          status: 'Completed',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'Collected and ready for recycling facility',
        },
      ],
    },
    {
      householdId: household2._id,
      collectorId: collector1._id,
      recyclerId: recyclerUser1._id,
      wasteCategory: 'Paper',
      description: 'Bundled newspapers, magazines, and office paper',
      quantity: 32,
      address: household2.address,
      pickupDate: yesterday,
      timeSlot: '02:00 PM - 05:00 PM',
      phone: household2.phone,
      instructions: 'Dry garage storage.',
      status: 'Completed',
      recyclingStatus: 'Completed',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: household2._id,
          role: 'household',
          note: 'Pickup scheduled by household',
        },
        {
          status: 'Completed',
          updatedBy: collector1._id,
          role: 'collector',
          note: 'Collected by Carlos Rivera',
        },
        {
          status: 'Recycling: Completed',
          updatedBy: recyclerUser1._id,
          role: 'recycler',
          note: 'Pulped and recycled at EcoCycle Materials Ltd.',
        },
      ],
    },
  ]);

  console.log('Seeded GreenLoop demo data:');
  console.log('  Admin:     admin@greenloop.com     / Password123!');
  console.log('  Household: maya@greenloop.com      / Password123!');
  console.log('  Collector: collector@greenloop.com / Password123!');
  console.log('  Recycler:  recycler@greenloop.com  / Password123!');
  void admin;
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedSampleData();
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Seeding error:', error);
      process.exit(1);
    }
  })();
}

module.exports = { DEFAULT_CATEGORIES, ensureDefaultCategories, seedSampleData };
