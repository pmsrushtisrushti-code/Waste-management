import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, Loader2, ArrowLeft } from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const FALLBACK_CATEGORIES = [
  'Plastic',
  'Paper',
  'Cardboard',
  'Metal',
  'Glass',
  'Electronic Waste',
  'Organic Waste',
  'Mixed Waste',
];

const TIME_SLOTS = [
  '08:00 AM - 11:00 AM',
  '11:00 AM - 02:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 07:00 PM',
];

export default function SchedulePickupPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];

  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [form, setForm] = useState({
    wasteCategory: 'Plastic',
    description: '',
    quantity: '',
    address: user?.address || '',
    pickupDate: todayStr,
    timeSlot: TIME_SLOTS[0],
    phone: user?.phone || '',
    instructions: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        if (data.categories?.length > 0) {
          const names = data.categories.map((c) => c.name);
          setCategories(names);
          setForm((prev) => ({
            ...prev,
            wasteCategory: names.includes(prev.wasteCategory) ? prev.wasteCategory : names[0],
          }));
        }
      } catch {
        // Keep default fallback list
      }
    };
    loadCategories();
  }, []);

  const validate = () => {
    const next = {};
    if (!form.wasteCategory) next.wasteCategory = 'Select a waste category';
    if (!form.description.trim() || form.description.trim().length < 3) {
      next.description = 'Please describe the waste items (min 3 characters)';
    }
    const qty = Number(form.quantity);
    if (!form.quantity || Number.isNaN(qty) || qty < 0.5 || qty > 10000) {
      next.quantity = 'Enter an estimated weight between 0.5 and 10,000 kg';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      next.address = 'Please enter a valid pickup address';
    }
    if (!form.pickupDate) next.pickupDate = 'Select a preferred pickup date';
    if (!form.timeSlot) next.timeSlot = 'Select a time slot';
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Enter a valid contact phone number';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/pickups', {
        ...form,
        quantity: Number(form.quantity),
      });
      showToast('Waste pickup scheduled successfully!', 'success');
      navigate('/dashboard/household');
    } catch (err) {
      showToast(err.message || 'Failed to schedule pickup', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl animate-fade-up">
      <button
        type="button"
        onClick={() => navigate('/dashboard/household')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:underline mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-3xl border border-beige-300 shadow-sm overflow-hidden">
        <div className="bg-forest-900 text-white px-6 sm:px-8 py-6">
          <h2 className="text-2xl font-extrabold font-display">Schedule Waste Pickup</h2>
          <p className="text-sm text-leaf-200 mt-1">
            Provide details about your recyclable materials so a nearby collector can accept your request.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Waste Category
              </label>
              <select
                value={form.wasteCategory}
                onChange={(e) => setForm({ ...form, wasteCategory: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.wasteCategory && (
                <p className="text-xs text-red-600 mt-1">{errors.wasteCategory}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Estimated Quantity (kg)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="e.g. 12.5"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
              {errors.quantity && <p className="text-xs text-red-600 mt-1">{errors.quantity}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1.5">
              Waste Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the items (e.g., 3 bags of clean PET plastic bottles and flattened cartons)"
              className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1.5">
              Pickup Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, apartment, city"
              className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
            {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Preferred Pickup Date
              </label>
              <input
                type="date"
                min={todayStr}
                value={form.pickupDate}
                onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
              {errors.pickupDate && (
                <p className="text-xs text-red-600 mt-1">{errors.pickupDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Preferred Time Slot
              </label>
              <select
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.timeSlot && <p className="text-xs text-red-600 mt-1">{errors.timeSlot}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Contact Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 555-0101"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1.5">
              Additional Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Gate code, parking details, or placement instructions"
              className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                <CalendarCheck className="w-4 h-4" />
                Confirm Waste Pickup
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
