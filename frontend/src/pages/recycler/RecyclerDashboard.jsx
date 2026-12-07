import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Boxes,
  Factory,
  History,
  User,
  CheckCircle2,
  Scale,
  ArrowRight,
  PackageCheck,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ProfilePanel from '../ProfilePage';

export default function RecyclerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, matRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/recyclers/materials'),
      ]);
      setStats(statsRes.data.stats);
      setMaterials(matRes.data.materials || []);
    } catch (err) {
      showToast(err.message || 'Failed to load recycling materials', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAcceptMaterial = async (id) => {
    setBusyId(id);
    try {
      await api.patch(`/recyclers/materials/${id}/accept`);
      showToast('Recyclable material batch accepted for processing!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not accept material batch', 'error');
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleProcessingStatus = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await api.patch(`/recyclers/materials/${id}/status`, {
        recyclingStatus: nextStatus,
        note: `Facility marked material batch as ${nextStatus}`,
      });
      showToast(`Material status updated to ${nextStatus}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update processing status', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const availableBatches = materials.filter(
    (m) =>
      m.recyclingStatus === 'Available' &&
      !m.recyclerId &&
      (categoryFilter === 'All' || m.wasteCategory === categoryFilter)
  );
  const activeProcessing = materials.filter(
    (m) =>
      m.recyclerId?._id === user?._id &&
      ['Accepted', 'Processing'].includes(m.recyclingStatus)
  );
  const completedHistory = materials.filter(
    (m) => m.recyclerId?._id === user?._id && m.recyclingStatus === 'Completed'
  );

  const navItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      active: activeTab === 'overview',
      onClick: () => setActiveTab('overview'),
    },
    {
      label: `Available Materials (${availableBatches.length})`,
      icon: Boxes,
      active: activeTab === 'available',
      onClick: () => setActiveTab('available'),
    },
    {
      label: `Processing Queue (${activeProcessing.length})`,
      icon: Factory,
      active: activeTab === 'processing',
      onClick: () => setActiveTab('processing'),
    },
    {
      label: 'Recycling History',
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

  const categories = ['All', ...new Set(materials.map((m) => m.wasteCategory))];

  const renderMaterialCard = (item, mode) => (
    <div
      key={item._id}
      className="bg-white rounded-3xl p-6 border border-beige-300 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
    >
      <div className="space-y-2 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-forest-900 text-white text-xs font-bold">
            {item.wasteCategory}
          </span>
          <span className="text-base font-extrabold text-forest-950">{item.quantity} kg</span>
          <StatusBadge status={item.recyclingStatus} />
        </div>

        <p className="text-sm text-stone-700 font-medium">{item.description}</p>

        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-500">
          <span>
            <strong>Origin Area:</strong> {item.address}
          </span>
          {item.collectorId?.name && (
            <span>
              <strong>Collected By:</strong> {item.collectorId.name} ({item.collectorId.phone})
            </span>
          )}
          <span>
            <strong>Collected Date:</strong> {new Date(item.pickupDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {mode === 'available' && (
          <button
            type="button"
            disabled={busyId === item._id}
            onClick={() => handleAcceptMaterial(item._id)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-leaf-400" />
            {busyId === item._id ? 'Accepting...' : 'Accept Material Request'}
          </button>
        )}

        {mode === 'processing' && (
          <>
            <select
              value={item.recyclingStatus}
              disabled={busyId === item._id}
              onChange={(e) => handleProcessingStatus(item._id, e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-beige-300 bg-beige-100 text-xs font-semibold text-forest-950"
            >
              <option value="Accepted">Accepted</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="button"
              disabled={busyId === item._id}
              onClick={() =>
                handleProcessingStatus(
                  item._id,
                  item.recyclingStatus === 'Accepted' ? 'Processing' : 'Completed'
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {item.recyclingStatus === 'Accepted' ? 'Start Processing' : 'Mark Recycled'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <DashboardLayout
      title={user?.recyclerProfile?.companyName || `${user?.name} — Recycling Portal`}
      subtitle="Claim collected recyclable materials and manage facility processing status"
      navItems={navItems}
    >
      {loading ? (
        <LoadingSpinner label="Loading recycling center dashboard..." />
      ) : activeTab === 'profile' ? (
        <ProfilePanel />
      ) : (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Waste Received"
              value={`${stats?.totalWasteReceivedKg ?? 0} kg`}
              subtitle="Claimed by your facility"
              icon={Scale}
              accent="dark"
            />
            <StatCard
              title="Pending Materials"
              value={stats?.pendingMaterials ?? 0}
              subtitle={`${stats?.availableMaterialsKg ?? 0} kg available`}
              icon={Boxes}
              accent="amber"
            />
            <StatCard
              title="Processed Materials"
              value={stats?.processedMaterials ?? 0}
              subtitle="Accepted or in processing"
              icon={Factory}
              accent="sky"
            />
            <StatCard
              title="Completed Recycling Requests"
              value={stats?.completedRecyclingRequests ?? 0}
              subtitle="Successfully recycled"
              icon={PackageCheck}
              accent="green"
            />
          </div>

          {(activeTab === 'overview' || activeTab === 'available') && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-forest-950 font-display">
                    Available Recyclable Materials
                  </h2>
                  <p className="text-xs text-stone-500">
                    Sorted material batches collected by scrap collectors and ready for recycling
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

              {availableBatches.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-beige-300 text-sm text-stone-500">
                  No unclaimed recyclable material batches available right now.
                </div>
              ) : (
                <div className="space-y-4">
                  {availableBatches.map((item) => renderMaterialCard(item, 'available'))}
                </div>
              )}
            </section>
          )}

          {(activeTab === 'overview' || activeTab === 'processing') && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-forest-950 font-display">
                  Active Processing Queue
                </h2>
                <p className="text-xs text-stone-500">
                  Update processing progress from Accepted to Processing and Completed
                </p>
              </div>

              {activeProcessing.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-beige-300 text-sm text-stone-500">
                  No materials currently in your processing queue.
                </div>
              ) : (
                <div className="space-y-4">
                  {activeProcessing.map((item) => renderMaterialCard(item, 'processing'))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'history' && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-forest-950 font-display">
                  Recycling History
                </h2>
                <p className="text-xs text-stone-500">
                  Archive of all material batches recycled by your facility
                </p>
              </div>

              {completedHistory.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-beige-300 text-sm text-stone-500">
                  No completed recycling batches yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {completedHistory.map((item) => renderMaterialCard(item, 'history'))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
