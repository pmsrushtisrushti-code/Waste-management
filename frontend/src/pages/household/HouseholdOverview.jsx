import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Truck,
  CalendarPlus,
  Leaf,
  ArrowRight,
  Package,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function HouseholdOverview() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [recentPickups, setRecentPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, pickupsRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/pickups'),
      ]);
      setStats(statsRes.data.stats);
      setRecentPickups(pickupsRes.data.pickups || []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner label="Loading household dashboard..." />;

  const activeOrRecent = recentPickups.slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-forest-900 to-forest-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-leaf-200 text-xs font-semibold mb-3">
            <Leaf className="w-3.5 h-3.5 text-leaf-400" />
            {stats?.totalKgRecycled || 0} kg Recycled So Far
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
            Hello, {user?.name}! Ready to recycle today?
          </h2>
          <p className="text-sm text-beige-100/80 mt-1.5 max-w-xl">
            Schedule a doorstep pickup for your sorted household recyclables and follow live collector updates.
          </p>
        </div>
        <Link
          to="/dashboard/household/schedule"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-leaf-400 hover:bg-leaf-200 text-forest-950 font-bold text-sm shadow-md transition-all shrink-0 self-start sm:self-center"
        >
          <CalendarPlus className="w-4 h-4" />
          Schedule Pickup
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Pickup Requests"
          value={stats?.totalRequests ?? 0}
          subtitle="All scheduled pickups"
          icon={ClipboardList}
          accent="dark"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pendingRequests ?? 0}
          subtitle="Awaiting collector match"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Active Pickups"
          value={stats?.activePickups ?? 0}
          subtitle="Accepted or in progress"
          icon={Truck}
          accent="sky"
        />
        <StatCard
          title="Completed Pickups"
          value={stats?.completedPickups ?? 0}
          subtitle={`${stats?.totalKgRecycled ?? 0} kg collected`}
          icon={CheckCircle2}
          accent="green"
        />
      </div>

      {/* Live Tracking Feed */}
      <div className="bg-white rounded-3xl border border-beige-300 shadow-sm p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-bold text-forest-950 font-display">
              Recent Pickup Tracking
            </h3>
            <p className="text-xs text-stone-500">
              Live status updates for your latest waste collection requests
            </p>
          </div>
          <Link
            to="/dashboard/household/requests"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
          >
            View All Requests <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeOrRecent.length === 0 ? (
          <div className="text-center py-12 bg-beige-100/60 rounded-2xl border border-dashed border-beige-300">
            <Package className="w-10 h-10 text-forest-700/50 mx-auto mb-3" />
            <p className="text-sm font-semibold text-forest-950">No pickup requests yet</p>
            <p className="text-xs text-stone-500 mt-1">
              Schedule your first waste pickup to connect with local collectors.
            </p>
            <Link
              to="/dashboard/household/schedule"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-900 text-white text-xs font-semibold hover:bg-forest-800"
            >
              <CalendarPlus className="w-4 h-4" />
              Schedule Now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrRecent.map((pickup) => (
              <div
                key={pickup._id}
                className="p-5 rounded-2xl bg-beige-100/60 border border-beige-300 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-forest-900 text-white text-xs font-bold">
                        {pickup.wasteCategory}
                      </span>
                      <span className="text-sm font-bold text-forest-950">
                        {pickup.quantity} kg
                      </span>
                      <StatusBadge status={pickup.status} />
                    </div>
                    <p className="text-sm text-stone-700 mt-2">{pickup.description}</p>
                    <p className="text-xs text-stone-500 mt-1">
                      Scheduled for {new Date(pickup.pickupDate).toLocaleDateString()} •{' '}
                      {pickup.timeSlot}
                      {pickup.collectorId?.name && (
                        <span className="ml-2 font-semibold text-forest-800">
                          • Collector: {pickup.collectorId.name}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <StatusTimeline status={pickup.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
