import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, XCircle, MapPin, Phone, Clock, Package } from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function HouseholdRequestsPage({ historyOnly = false }) {
  const [pickups, setPickups] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const { showToast } = useToast();

  const fetchPickups = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/pickups');
      setPickups(data.pickups || []);
    } catch (err) {
      showToast(err.message || 'Could not load pickup requests', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPickups();
  }, [fetchPickups]);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await api.patch(`/pickups/${id}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by household',
      });
      showToast('Pickup request cancelled', 'info');
      await fetchPickups();
    } catch (err) {
      showToast(err.message || 'Unable to cancel pickup', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading pickup requests..." />;

  const scoped = historyOnly
    ? pickups.filter((p) => ['Completed', 'Cancelled'].includes(p.status))
    : pickups.filter((p) =>
        statusFilter === 'All' ? true : p.status === statusFilter
      );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-forest-950 font-display">
            {historyOnly ? 'Pickup History' : 'My Pickup Requests'}
          </h2>
          <p className="text-sm text-stone-500">
            {historyOnly
              ? 'Archive of your completed and cancelled waste collections'
              : 'Track active pickups and cancel pending requests if needed'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!historyOnly && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-xl bg-white border border-beige-300 text-sm font-medium text-forest-900"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Collector Assigned">Collector Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          )}
          <Link
            to="/dashboard/household/schedule"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-900 text-white text-sm font-semibold hover:bg-forest-800"
          >
            <CalendarPlus className="w-4 h-4" />
            New Pickup
          </Link>
        </div>
      </div>

      {scoped.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-beige-300">
          <Package className="w-10 h-10 text-forest-700/40 mx-auto mb-3" />
          <p className="font-bold text-forest-950">No matching pickup records</p>
          <p className="text-xs text-stone-500 mt-1">
            {historyOnly
              ? 'Completed or cancelled pickups will appear here.'
              : 'Schedule a pickup or adjust your status filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {scoped.map((pickup) => (
            <div
              key={pickup._id}
              className="bg-white rounded-3xl p-6 border border-beige-300 shadow-sm space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-forest-900 text-white text-xs font-bold">
                      {pickup.wasteCategory}
                    </span>
                    <span className="text-base font-extrabold text-forest-950">
                      {pickup.quantity} kg
                    </span>
                    <StatusBadge status={pickup.status} />
                    {pickup.status === 'Completed' && pickup.recyclingStatus && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-leaf-50 text-forest-800 border border-leaf-200">
                        Recycling: {pickup.recyclingStatus}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-stone-700">{pickup.description}</p>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-500 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-forest-700" />
                      {new Date(pickup.pickupDate).toLocaleDateString()} ({pickup.timeSlot})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest-700" />
                      {pickup.address}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-forest-700" />
                      {pickup.phone}
                    </span>
                  </div>

                  {pickup.instructions && (
                    <p className="text-xs text-stone-500 italic">
                      Note: {pickup.instructions}
                    </p>
                  )}

                  {pickup.collectorId && (
                    <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-leaf-50 border border-leaf-200 text-xs text-forest-900">
                      <span className="font-semibold">Assigned Collector:</span>
                      <span>{pickup.collectorId.name}</span>
                      <span className="text-stone-500">({pickup.collectorId.phone})</span>
                    </div>
                  )}
                </div>

                {pickup.status === 'Pending' && (
                  <button
                    type="button"
                    disabled={cancellingId === pickup._id}
                    onClick={() => handleCancel(pickup._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors self-start cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    {cancellingId === pickup._id ? 'Cancelling...' : 'Cancel Request'}
                  </button>
                )}
              </div>

              <StatusTimeline status={pickup.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
