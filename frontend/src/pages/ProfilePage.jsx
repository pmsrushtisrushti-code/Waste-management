import { useState } from 'react';
import { Save, Loader2, User as UserIcon } from 'lucide-react';
import api from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ALL_MATERIALS = [
  'Plastic',
  'Paper',
  'Cardboard',
  'Metal',
  'Glass',
  'Electronic Waste',
  'Organic Waste',
  'Mixed Waste',
];

export default function ProfilePanel() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    password: '',
    companyName: user?.recyclerProfile?.companyName || user?.name || '',
    materialsAccepted: user?.recyclerProfile?.materialsAccepted || [],
  });
  const [saving, setSaving] = useState(false);

  const toggleMaterial = (mat) => {
    setForm((prev) => ({
      ...prev,
      materialsAccepted: prev.materialsAccepted.includes(mat)
        ? prev.materialsAccepted.filter((m) => m !== mat)
        : [...prev.materialsAccepted, mat],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      showToast('Name, phone, and address are required', 'error');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        ...(form.password ? { password: form.password } : {}),
        ...(user?.role === 'recycler'
          ? {
              companyName: form.companyName.trim(),
              materialsAccepted: form.materialsAccepted,
            }
          : {}),
      });
      updateLocalUser(data.user);
      setForm((prev) => ({ ...prev, password: '' }));
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-beige-300 shadow-sm p-6 sm:p-8 max-w-2xl">
      <div className="flex items-center gap-4 pb-6 border-b border-beige-200">
        <div className="w-14 h-14 rounded-2xl bg-forest-900 text-leaf-100 flex items-center justify-center">
          <UserIcon className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-forest-950 font-display">Account Profile</h2>
          <p className="text-sm text-stone-500">
            Role: <span className="font-semibold capitalize text-forest-800">{user?.role}</span> • {user?.email}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1.5">Phone Number</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-forest-900 mb-1.5">Address</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
          />
        </div>

        {user?.role === 'recycler' && (
          <div className="p-4 rounded-2xl bg-leaf-50 border border-leaf-200 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Company Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-2">
                Accepted Recyclable Materials
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_MATERIALS.map((mat) => {
                  const active = form.materialsAccepted.includes(mat);
                  return (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => toggleMaterial(mat)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-white text-forest-900 border-beige-300'
                      }`}
                    >
                      {mat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-forest-900 mb-1.5">
            New Password (leave blank to keep current password)
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimum 6 characters"
            className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-semibold transition-all cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
