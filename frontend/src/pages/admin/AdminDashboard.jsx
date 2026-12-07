import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Tags,
  User,
  Home,
  Truck,
  Factory,
  Clock,
  CheckCircle2,
  Trash2,
  Plus,
  ShieldAlert,
  Leaf,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ProfilePanel from '../ProfilePage';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [roleFilter, setRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [pickupStatusFilter, setPickupStatusFilter] = useState('All');

  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    co2Factor: '1.8',
    examples: '',
  });
  const [creatingCat, setCreatingCat] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, pickupsRes, catRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/pickups'),
        api.get('/categories?includeInactive=true'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setPickups(pickupsRes.data.pickups || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleUserStatus = async (targetUser) => {
    try {
      await api.patch(`/admin/users/${targetUser._id}`, {
        isActive: !targetUser.isActive,
      });
      showToast(
        `${targetUser.name} is now ${!targetUser.isActive ? 'active' : 'suspended'}`,
        'success'
      );
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update user', 'error');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Delete user "${targetUser.name}" (${targetUser.email})?`)) return;
    try {
      await api.delete(`/admin/users/${targetUser._id}`);
      showToast('User deleted successfully', 'info');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to delete user', 'error');
    }
  };

  const handleAdminPickupStatus = async (pickupId, status) => {
    try {
      await api.patch(`/pickups/${pickupId}/status`, {
        status,
        note: `Status updated to ${status} by administrator`,
      });
      showToast(`Pickup status updated to ${status}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update pickup status', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim() || !newCategory.description.trim()) {
      showToast('Category name and description are required', 'error');
      return;
    }
    setCreatingCat(true);
    try {
      await api.post('/admin/categories', {
        name: newCategory.name.trim(),
        description: newCategory.description.trim(),
        co2Factor: Number(newCategory.co2Factor || 1.8),
        examples: newCategory.examples
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      showToast('Recycling category added!', 'success');
      setNewCategory({ name: '', description: '', co2Factor: '1.8', examples: '' });
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not create category', 'error');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleToggleCategory = async (cat) => {
    try {
      await api.put(`/admin/categories/${cat._id}`, { isActive: !cat.isActive });
      showToast(`Category "${cat.name}" ${!cat.isActive ? 'enabled' : 'disabled'}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not update category', 'error');
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      showToast('Category deleted', 'info');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not delete category', 'error');
    }
  };

  const navItems = [
    {
      label: 'Platform Overview',
      icon: LayoutDashboard,
      active: activeTab === 'overview',
      onClick: () => setActiveTab('overview'),
    },
    {
      label: `Manage Users (${users.length})`,
      icon: Users,
      active: activeTab === 'users',
      onClick: () => setActiveTab('users'),
    },
    {
      label: `Pickup Requests (${pickups.length})`,
      icon: ClipboardList,
      active: activeTab === 'pickups',
      onClick: () => setActiveTab('pickups'),
    },
    {
      label: `Waste Categories (${categories.length})`,
      icon: Tags,
      active: activeTab === 'categories',
      onClick: () => setActiveTab('categories'),
    },
    {
      label: 'Profile',
      icon: User,
      active: activeTab === 'profile',
      onClick: () => setActiveTab('profile'),
    },
  ];

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const filteredPickups = pickups.filter(
    (p) => pickupStatusFilter === 'All' || p.status === pickupStatusFilter
  );

  const maxCategoryKg = Math.max(
    1,
    ...(stats?.categoryBreakdown || []).map((c) => c.kg || 0)
  );

  return (
    <DashboardLayout
      title="GreenLoop Admin Control Center"
      subtitle="Monitor marketplace activity, manage users, and configure recycling categories"
      navItems={navItems}
    >
      {loading ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : activeTab === 'profile' ? (
        <ProfilePanel />
      ) : (
        <div className="space-y-6 animate-fade-up">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Registered Users"
              value={stats?.totalUsers ?? 0}
              subtitle={`${stats?.totalHouseholds ?? 0} households • ${stats?.totalCollectors ?? 0} collectors`}
              icon={Users}
              accent="dark"
            />
            <StatCard
              title="Households & Collectors"
              value={`${stats?.totalHouseholds ?? 0} / ${stats?.totalCollectors ?? 0}`}
              subtitle={`${stats?.totalRecyclers ?? 0} recycling companies`}
              icon={Home}
              accent="green"
            />
            <StatCard
              title="Total Pickup Requests"
              value={stats?.totalPickupRequests ?? 0}
              subtitle={`${stats?.pendingRequests ?? 0} pending • ${stats?.activeRequests ?? 0} active`}
              icon={ClipboardList}
              accent="amber"
            />
            <StatCard
              title="Completed Requests"
              value={stats?.completedRequests ?? 0}
              subtitle={`${stats?.totalKgRecycled ?? 0} kg recycled • ${stats?.co2SavedKg ?? 0} kg CO₂ saved`}
              icon={CheckCircle2}
              accent="sky"
            />
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Role Breakdown */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-beige-300 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-forest-950 font-display">
                  User Distribution
                </h3>
                <div className="space-y-3">
                  {[
                    { label: 'Households', count: stats?.totalHouseholds ?? 0, icon: Home },
                    { label: 'Scrap Collectors', count: stats?.totalCollectors ?? 0, icon: Truck },
                    {
                      label: 'Recycling Companies',
                      count: stats?.totalRecyclers ?? 0,
                      icon: Factory,
                    },
                    { label: 'Pending Pickups', count: stats?.pendingRequests ?? 0, icon: Clock },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.label}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-beige-100 border border-beige-200"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-forest-900 text-leaf-100 flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-semibold text-forest-950">{row.label}</span>
                        </div>
                        <span className="text-lg font-extrabold text-forest-900 font-display">
                          {row.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Waste Category Statistics */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-beige-300 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-forest-950 font-display">
                      Volume by Waste Category
                    </h3>
                    <p className="text-xs text-stone-500">
                      Aggregated kilogram volume across all scheduled pickups
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-leaf-100 text-forest-900 text-xs font-bold">
                    <Leaf className="w-3.5 h-3.5" />
                    {stats?.co2SavedKg ?? 0} kg CO₂ Saved
                  </div>
                </div>

                {(stats?.categoryBreakdown || []).length === 0 ? (
                  <p className="text-sm text-stone-500 py-8 text-center">
                    No pickup volume data recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3 pt-2">
                    {stats.categoryBreakdown.map((item) => {
                      const widthPct = Math.max(8, Math.round((item.kg / maxCategoryKg) * 100));
                      return (
                        <div key={item.category} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold text-forest-950">
                            <span>
                              {item.category} ({item.count} requests)
                            </span>
                            <span>{item.kg} kg</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-beige-200 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-forest-800 transition-all duration-500"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white rounded-3xl border border-beige-300 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-beige-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-forest-950 font-display">
                    All Registered Users
                  </h2>
                  <p className="text-xs text-stone-500">
                    Search, filter by role, suspend, or remove platform accounts
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="px-4 py-2 rounded-xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-forest-700"
                  />
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-beige-300 text-xs font-semibold text-forest-900 bg-white"
                  >
                    <option value="all">All Roles</option>
                    <option value="household">Households</option>
                    <option value="collector">Scrap Collectors</option>
                    <option value="recycler">Recycling Companies</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-beige-100 text-xs uppercase text-forest-900 font-bold">
                    <tr>
                      <th className="px-6 py-3.5">User</th>
                      <th className="px-6 py-3.5">Role</th>
                      <th className="px-6 py-3.5">Contact</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-200">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-beige-100/40">
                        <td className="px-6 py-4">
                          <p className="font-bold text-forest-950">{u.name}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="capitalize px-2.5 py-1 rounded-full text-xs font-semibold bg-leaf-100 text-forest-900">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-stone-600">
                          <p>{u.phone}</p>
                          <p className="text-stone-400 truncate max-w-[200px]">{u.address}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              u.isActive
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                          {u._id !== user?._id && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-beige-300 text-xs font-semibold text-forest-900 hover:bg-beige-100 cursor-pointer"
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                                {u.isActive ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'pickups' && (
            <div className="bg-white rounded-3xl border border-beige-300 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-beige-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-forest-950 font-display">
                    All Platform Pickup Requests
                  </h2>
                  <p className="text-xs text-stone-500">
                    Monitor household requests, collector assignments, and recycling handoffs
                  </p>
                </div>
                <select
                  value={pickupStatusFilter}
                  onChange={(e) => setPickupStatusFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-beige-300 text-xs font-semibold text-forest-900 bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Collector Assigned">Collector Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-beige-100 text-xs uppercase text-forest-900 font-bold">
                    <tr>
                      <th className="px-6 py-3.5">Category & Qty</th>
                      <th className="px-6 py-3.5">Household</th>
                      <th className="px-6 py-3.5">Collector</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5">Recycling</th>
                      <th className="px-6 py-3.5 text-right">Override Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-beige-200">
                    {filteredPickups.map((p) => (
                      <tr key={p._id} className="hover:bg-beige-100/40">
                        <td className="px-6 py-4">
                          <p className="font-bold text-forest-950">
                            {p.wasteCategory} ({p.quantity} kg)
                          </p>
                          <p className="text-xs text-stone-500 truncate max-w-[220px]">
                            {p.description}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <p className="font-semibold text-forest-950">
                            {p.householdId?.name || 'N/A'}
                          </p>
                          <p className="text-stone-500">{p.address}</p>
                        </td>
                        <td className="px-6 py-4 text-xs text-stone-600">
                          {p.collectorId ? p.collectorId.name : 'Unassigned'}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={p.recyclingStatus} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <select
                            value={p.status}
                            onChange={(e) => handleAdminPickupStatus(p._id, e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-beige-300 text-xs font-semibold bg-white"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Collector Assigned">Collector Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-beige-300 shadow-sm h-fit">
                <h3 className="text-lg font-bold text-forest-950 font-display mb-4">
                  Add Recycling Category
                </h3>
                <form onSubmit={handleCreateCategory} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest-900 mb-1">
                      Category Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      placeholder="e.g. Textiles"
                      className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest-900 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={newCategory.description}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, description: e.target.value })
                      }
                      placeholder="Describe recyclable items accepted under this category"
                      className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-forest-900 mb-1">
                        CO₂ Factor (kg/kg)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={newCategory.co2Factor}
                        onChange={(e) =>
                          setNewCategory({ ...newCategory, co2Factor: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest-900 mb-1">
                        Examples (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newCategory.examples}
                        onChange={(e) =>
                          setNewCategory({ ...newCategory, examples: e.target.value })
                        }
                        placeholder="Clothes, Linen"
                        className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={creatingCat}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {creatingCat ? 'Adding...' : 'Add Category'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="bg-white rounded-2xl p-5 border border-beige-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-forest-950">{cat.name}</h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            cat.isActive
                              ? 'bg-leaf-100 text-forest-900'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1">{cat.description}</p>
                      <p className="text-[11px] text-stone-400 mt-1">
                        CO₂ Impact: {cat.co2Factor} kg/kg
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleCategory(cat)}
                        className="px-3 py-1.5 rounded-lg border border-beige-300 text-xs font-semibold text-forest-900 hover:bg-beige-100 cursor-pointer"
                      >
                        {cat.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
