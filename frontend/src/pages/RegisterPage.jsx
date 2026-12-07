import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Loader2, Eye, EyeOff, Recycle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth, ROLE_HOME_ROUTES } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const MATERIAL_OPTIONS = [
  'Plastic',
  'Paper',
  'Cardboard',
  'Metal',
  'Glass',
  'Electronic Waste',
  'Organic Waste',
  'Mixed Waste',
];

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const validInitialRole = ['household', 'collector', 'recycler'].includes(initialRole)
    ? initialRole
    : 'household';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    role: validInitialRole,
    companyName: '',
    materialsAccepted: ['Plastic', 'Paper', 'Cardboard', 'Metal'],
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(ROLE_HOME_ROUTES[user.role] || '/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Please enter a valid phone number';
    }
    if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      next.address = 'Please enter a complete street address';
    }
    if (form.role === 'recycler' && form.materialsAccepted.length === 0) {
      next.materialsAccepted = 'Select at least one accepted material';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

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
    if (!validate()) return;

    setSubmitting(true);
    try {
      const registeredUser = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        address: form.address.trim(),
        role: form.role,
        ...(form.role === 'recycler'
          ? {
              companyName: form.companyName.trim() || form.name.trim(),
              materialsAccepted: form.materialsAccepted,
            }
          : {}),
      });
      showToast(`Welcome to GreenLoop, ${registeredUser.name}!`, 'success');
      navigate(ROLE_HOME_ROUTES[registeredUser.role] || '/', { replace: true });
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-beige-100">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6">
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl border border-beige-300 overflow-hidden animate-fade-up">
          <div className="bg-forest-900 text-white px-6 sm:px-8 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold font-display">Create Your GreenLoop Account</h1>
              <p className="text-sm text-leaf-200 mt-1">
                Join households, scrap collectors, and recycling companies
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-leaf-400 text-forest-950 flex items-center justify-center shrink-0">
              <Recycle className="w-6 h-6" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-forest-800 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 'household', label: 'Household', desc: 'Schedule waste pickups' },
                  { value: 'collector', label: 'Scrap Collector', desc: 'Collect & earn' },
                  { value: 'recycler', label: 'Recycling Company', desc: 'Process materials' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: opt.value })}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      form.role === opt.value
                        ? 'border-forest-800 bg-leaf-50 ring-2 ring-forest-700/30'
                        : 'border-beige-300 bg-beige-100/50 hover:bg-beige-100'
                    }`}
                  >
                    <p className="font-bold text-sm text-forest-950">{opt.label}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  {form.role === 'recycler' ? 'Contact Person / Full Name' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Maya Lin"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="maya@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>
            </div>

            {form.role === 'recycler' && (
              <div className="p-4 rounded-2xl bg-leaf-50 border border-leaf-200 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                    Recycling Company Name
                  </label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="EcoCycle Materials Ltd."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-2">
                    Recyclable Materials Accepted
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MATERIAL_OPTIONS.map((mat) => {
                      const active = form.materialsAccepted.includes(mat);
                      return (
                        <button
                          key={mat}
                          type="button"
                          onClick={() => toggleMaterial(mat)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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
                  {errors.materialsAccepted && (
                    <p className="text-xs text-red-600 mt-1">{errors.materialsAccepted}</p>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 555-0199"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="42 Maple Leaf Ave, Green City"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-stone-400 hover:text-forest-800"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>

            <p className="text-center text-sm text-stone-600">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-forest-800 hover:underline">
                Login here
              </Link>
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
