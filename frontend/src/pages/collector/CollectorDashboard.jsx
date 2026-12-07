import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  PackageSearch,
  Truck,
  History,
  User,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  Package,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ProfilePanel from '../ProfilePage';

const NEXT_COLLECTOR_STATUS = {
  Accepted: 'Collector Assigned',
  'Collector Assigned': 'In Progress',
  'In Progress': 'Completed',
};

export default function CollectorDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, pickupsRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/pickups'),
      ]);
      setStats(statsRes.data.stats);
      setPickups(pickupsRes.data.pickups || []);
    } catch (err) {
      showToast(err.message || 'Failed to load collector data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAccept = async (pickupId) => {
    setBusyId(pickupId);
    try {
      await api.patch(`/pickups/${pickupId}/accept`);
      showToast('Pickup request accepted! Added to your active collections.', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not accept pickup', 'error');
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusUpdate = async (pickupId, nextStatus) => {
    setBusyId(pickupId);
    try {
      await api.patch(`/pickups/${pickupId}/status`, {
        status: nextStatus,
        note: `Updated to ${nextStatus} by collector`,
      });
      showToast(`Collection status updated to ${nextStatus}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const availablePickups = pickups.filter(
    (p) =>
      p.status === 'Pending' &&
      !p.collectorId &&
      (categoryFilter === 'All' || p.wasteCategory === categoryFilter)
  );
  const myActivePickups = pickups.filter(
    (p) =>
      p.collectorId?._id === user?._id &&
      ['Accepted', 'Collector Assigned', 'In Progress'].includes(p.status)
  );
  const myCompletedPickups = pickups.filter(
    (p) => p.collectorId?._id === user?._id && p.status === 'Completed'
  );

  const navItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      active: activeTab === 'overview',
      onClick: () => setActiveTab('overview'),
    },
    {
      label: `Available Requests (${availablePickups.length})`,
      icon: PackageSearch,
      active: activeTab === 'available',
      onClick: () => setActiveTab('available'),
    },
    {
      label: `Accepted & Active (${myActivePickups.length})`,
      icon: Truck,
      active: activeTab === 'active',
      onClick: () => setActiveTab('active'),
    },
    {
      label: 'Collection History',
      icon: History,
      active: activeTab === 'history',
      onClick: () => setActiveTab('history'),
    },
    {
      label: 'Profile',
      icon: User,
      active: activeTab === 'profile',
      onClick: () => setActiveTab('profile'),
    },
  ];

  const categories = ['All', ...new Set(pickups.map((p) => p.wasteCategory))];

  const renderPickupCard = (pickup, mode) => {
    const nextStatus = NEXT_COLLECTOR_STATUS[pickup.status];
    return (
      <div
        key={pickup._id}
        className="bg-white rounded-3xl p-6 border border-beige-300 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-forest-900 text-white text-xs font-bold">
              {pickup.wasteCategory}
            </span>
            <span className="text-base font-extrabold text-forest-950">
              {pickup.quantity} kg
            </span>
            <StatusBadge status={pickup.status} />
          </div>

          <p className="text-sm text-stone-700 font-medium">{pickup.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 pt-1">
            <p className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>
                <strong>Household:</strong> {pickup.householdId?.name || 'Resident'}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>{pickup.phone}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>{pickup.address}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-forest-700 shrink-0" />
              <span>
                {new Date(pickup.pickupDate).toLocaleDateString()} • {pickup.timeSlot}
              </span>
            </p>
          </div>

          {pickup.instructions && (
            <p className="text-xs text-stone-500 italic bg-beige-100 px-3 py-2 rounded-xl">
              Instructions: {pickup.instructions}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {mode === 'available' && (
            <button
              type="button"
              disabled={busyId === pickup._id}
              onClick={() => handleAccept(pickup._id)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-leaf-400" />
              {busyId === pickup._id ? 'Accepting...' : 'Accept Pickup'}
            </button>
          )}

          {mode === 'active' && (
            <>
              <select
                value={pickup.status}
                disabled={busyId === pickup._id}
                onChange={(e) => handleStatusUpdate(pickup._id, e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-beige-300 bg-beige-100 text-xs font-semibold text-forest-950"
              >
                <option value="Accepted">Accepted</option>
                <option value="Collector Assigned">Collector Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              {nextStatus && (
                <button
                  type="button"
                  disabled={busyId === pickup._id}
                  onClick={() => handleStatusUpdate(pickup._id, nextStatus)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {busyId === pickup._id
                    ? 'Updating...'
                    : nextStatus === 'Completed'
                    ? 'Mark Completed'
                    : `Move to ${nextStatus}`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      title={`Scrap Collector Hub — ${user?.name || ''}`}
      subtitle="Claim open neighborhood pickup requests and update live collection progress"
      navItems={navItems}
    >
      {loading ? (
        <LoadingSpinner label="Loading collector workspace..." />
      ) : activeTab === 'profile' ? (
        <ProfilePanel />
      ) : (
        <div className="space-y-6 animate-fade-up">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Available Pickup Requests"
              value={stats?.availableRequests ?? 0}
              subtitle="Ready to accept"
              icon={PackageSearch}
              accent="amber"
            />
            <StatCard
              title="Accepted Requests"
              value={stats?.acceptedRequests ?? 0}
              subtitle="Active in your route"
              icon={Truck}
              accent="sky"
            />
            <StatCard
              title="Completed Collections"
              value={stats?.completedCollections ?? 0}
              subtitle={`${stats?.totalKgCollected ?? 0} kg collected`}
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              title="Total Collections"
              value={stats?.totalCollections ?? 0}
              subtitle="All assigned pickups"
              icon={LayoutDashboard}
              accent="dark"
            />
          </div>

          {(activeTab === 'overview' || activeTab === 'available') && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-forest-950 font-display">
                    Available Pickup Requests
                  </h2>
                  <p className="text-xs text-stone-500">
                    Requests are locked exclusively once accepted by a collector
                  </p>
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-white border border-beige-300 text-xs font-semibold text-forest-900"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              {availablePickups.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-beige-300">
                  <Package className="w-9 h-9 text-forest-700/40 mx-auto mb-2" />
                  <p className="text-sm font-bold text-forest-950">No pending pickup requests right now</p>
                  <p className="text-xs text-stone-500 mt-1">
                    Check back shortly as households schedule new collections.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {availablePickups.map((p) => renderPickupCard(p, 'available'))}
                </div>
              )}
            </section>
          )}

          {(activeTab === 'overview' || activeTab === 'active') && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-forest-950 font-display">
                  My Active Collections
                </h2>
                <p className="text-xs text-stone-500">
                  Update status as you assign, collect, and complete each pickup
                </p>
              </div>

              {myActivePickups.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-beige-300 text-sm text-stone-500">
                  You have no active pickups in progress. Accept a request above to begin!
                </div>
              ) : (
                <div className="space-y-4">
                  {myActivePickups.map((p) => renderPickupCard(p, 'active'))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'history' && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-forest-950 font-display">
                  Completed Collections
                </h2>
                <p className="text-xs text-stone-500">
                  Collections completed and handed over to the recycling marketplace
                </p>
              </div>

              {myCompletedPickups.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-beige-300 text-sm text-stone-500">
                  No completed collections yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {myCompletedPickups.map((p) => renderPickupCard(p, 'history'))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
