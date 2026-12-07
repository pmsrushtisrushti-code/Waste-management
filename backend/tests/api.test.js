const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_jwt_secret_greenloop';

const { connectDB, disconnectDB } = require('../config/db');
const { ensureDefaultCategories } = require('../seed');
const { createApp } = require('../server');
const User = require('../models/User');

let server;
let baseUrl;

const apiRequest = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
};

describe('GreenLoop Full-Stack API & Workflow Tests', () => {
  let householdToken;
  let collector1Token;
  let collector2Token;
  let recyclerToken;
  let adminToken;
  let pickupId;

  before(async () => {
    await connectDB();
    await ensureDefaultCategories();

    // Seed an admin account directly for admin API tests
    await User.create({
      name: 'Platform Admin',
      email: 'admin@test.com',
      phone: '5550000',
      password: 'Password123!',
      address: '100 Admin Plaza',
      role: 'admin',
    });

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
  });

  it('registers household, two collectors, and a recycling company', async () => {
    const hRes = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alice Household',
        email: 'alice@test.com',
        phone: '5551111',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        address: '12 Oak Street',
        role: 'household',
      }),
    });
    assert.equal(hRes.status, 201);
    householdToken = hRes.data.token;

    const c1Res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Bob Collector',
        email: 'bob@test.com',
        phone: '5552222',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        address: '45 Depot Road',
        role: 'collector',
      }),
    });
    assert.equal(c1Res.status, 201);
    collector1Token = c1Res.data.token;

    const c2Res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Charlie Collector',
        email: 'charlie@test.com',
        phone: '5553333',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        address: '88 Depot Road',
        role: 'collector',
      }),
    });
    assert.equal(c2Res.status, 201);
    collector2Token = c2Res.data.token;

    const rRes = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'EcoCycle Plant',
        email: 'ecocycle@test.com',
        phone: '5554444',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        address: '900 Industrial Way',
        role: 'recycler',
        companyName: 'EcoCycle Processing Ltd',
        materialsAccepted: ['Plastic', 'Metal'],
      }),
    });
    assert.equal(rRes.status, 201);
    assert.equal(rRes.data.user.recyclerProfile.companyName, 'EcoCycle Processing Ltd');
    recyclerToken = rRes.data.token;

    const adminLogin = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@test.com', password: 'Password123!' }),
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.data.token;
  });

  it('enforces role-based access control and creates a household pickup', async () => {
    // Collector cannot create a pickup
    const denied = await apiRequest('/pickups', {
      method: 'POST',
      token: collector1Token,
      body: JSON.stringify({
        wasteCategory: 'Plastic',
        description: 'PET bottles',
        quantity: 10,
        address: '12 Oak Street',
        pickupDate: new Date().toISOString(),
        timeSlot: '08:00 AM - 11:00 AM',
        phone: '5551111',
      }),
    });
    assert.equal(denied.status, 403);

    // Household creates pickup
    const created = await apiRequest('/pickups', {
      method: 'POST',
      token: householdToken,
      body: JSON.stringify({
        wasteCategory: 'Plastic',
        description: 'Sorted PET bottles and HDPE jugs',
        quantity: 15,
        address: '12 Oak Street',
        pickupDate: new Date().toISOString(),
        timeSlot: '08:00 AM - 11:00 AM',
        phone: '5551111',
        instructions: 'Near side gate',
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.pickup.status, 'Pending');
    pickupId = created.data.pickup._id;
  });

  it('prevents multiple collectors from accepting the same pickup concurrently', async () => {
    const [res1, res2] = await Promise.all([
      apiRequest(`/pickups/${pickupId}/accept`, { method: 'PATCH', token: collector1Token }),
      apiRequest(`/pickups/${pickupId}/accept`, { method: 'PATCH', token: collector2Token }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    assert.deepEqual(statuses, [200, 409]);

    // Ensure collector1 or collector2 is the single winner
    const winnerToken = res1.status === 200 ? collector1Token : collector2Token;

    // Winner moves pickup through all tracking stages to Completed
    for (const nextStatus of ['Collector Assigned', 'In Progress', 'Completed']) {
      const upd = await apiRequest(`/pickups/${pickupId}/status`, {
        method: 'PATCH',
        token: winnerToken,
        body: JSON.stringify({ status: nextStatus }),
      });
      assert.equal(upd.status, 200);
      assert.equal(upd.data.pickup.status, nextStatus);
    }
  });

  it('allows recycling company to claim completed material and update processing status', async () => {
    const list = await apiRequest('/recyclers/materials', { token: recyclerToken });
    assert.equal(list.status, 200);
    assert.equal(list.data.materials.length, 1);
    assert.equal(list.data.materials[0].recyclingStatus, 'Available');

    const claim = await apiRequest(`/recyclers/materials/${pickupId}/accept`, {
      method: 'PATCH',
      token: recyclerToken,
    });
    assert.equal(claim.status, 200);
    assert.equal(claim.data.material.recyclingStatus, 'Accepted');

    const proc = await apiRequest(`/recyclers/materials/${pickupId}/status`, {
      method: 'PATCH',
      token: recyclerToken,
      body: JSON.stringify({ recyclingStatus: 'Processing' }),
    });
    assert.equal(proc.status, 200);
    assert.equal(proc.data.material.recyclingStatus, 'Processing');

    const done = await apiRequest(`/recyclers/materials/${pickupId}/status`, {
      method: 'PATCH',
      token: recyclerToken,
      body: JSON.stringify({ recyclingStatus: 'Completed' }),
    });
    assert.equal(done.status, 200);
    assert.equal(done.data.material.recyclingStatus, 'Completed');
  });

  it('returns real aggregated dashboard and public stats from MongoDB', async () => {
    const adminStats = await apiRequest('/stats/dashboard', { token: adminToken });
    assert.equal(adminStats.status, 200);
    assert.equal(adminStats.data.stats.totalUsers, 5);
    assert.equal(adminStats.data.stats.completedRequests, 1);
    assert.equal(adminStats.data.stats.totalKgRecycled, 15);

    const publicStats = await apiRequest('/stats/public');
    assert.equal(publicStats.status, 200);
    assert.equal(publicStats.data.stats.totalKgRecycled, 15);
    assert.equal(publicStats.data.categories.length, 8);
  });

  it('supports forgot-password reset, household pickup cancellation, and admin management', async () => {
    // Forgot password verification + reset
    const resetRes = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({
        email: 'alice@test.com',
        phone: '5551111',
        newPassword: 'NewPassword123!',
      }),
    });
    assert.equal(resetRes.status, 200);

    const relogin = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@test.com', password: 'NewPassword123!' }),
    });
    assert.equal(relogin.status, 200);
    householdToken = relogin.data.token;

    // Household creates & cancels a pending pickup
    const p2 = await apiRequest('/pickups', {
      method: 'POST',
      token: householdToken,
      body: JSON.stringify({
        wasteCategory: 'Glass',
        description: 'Glass jars',
        quantity: 5,
        address: '12 Oak Street',
        pickupDate: new Date().toISOString(),
        timeSlot: '11:00 AM - 02:00 PM',
        phone: '5551111',
      }),
    });
    assert.equal(p2.status, 201);

    const cancelRes = await apiRequest(`/pickups/${p2.data.pickup._id}/status`, {
      method: 'PATCH',
      token: householdToken,
      body: JSON.stringify({ status: 'Cancelled' }),
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.pickup.status, 'Cancelled');

    // Admin creates & deletes a category and inspects users
    const usersRes = await apiRequest('/admin/users', { token: adminToken });
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.data.users.length, 5);

    const catCreate = await apiRequest('/admin/categories', {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({
        name: 'Textiles',
        description: 'Clean clothing and fabric scraps',
        co2Factor: 2.4,
      }),
    });
    assert.equal(catCreate.status, 201);

    const catDelete = await apiRequest(`/admin/categories/${catCreate.data.category._id}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(catDelete.status, 200);
  });
});
