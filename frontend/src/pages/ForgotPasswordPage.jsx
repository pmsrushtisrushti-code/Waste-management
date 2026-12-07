import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/apiClient';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const [form, setForm] = useState({ email: '', phone: '', newPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', form);
      showToast(data.message || 'Password reset successfully!', 'success');
      navigate('/login');
    } catch (err) {
      showToast(err.message || 'Could not reset password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-beige-100">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-14 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-beige-300 overflow-hidden animate-fade-up">
          <div className="bg-forest-900 text-white px-7 py-6">
            <h1 className="text-2xl font-extrabold font-display">Reset Password</h1>
            <p className="text-sm text-leaf-200 mt-1">
              Verify your registered email and phone number to set a new password
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Registered Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Registered Phone Number
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 555-0101"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white font-semibold text-sm transition-all cursor-pointer"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>

            <Link
              to="/login"
              className="flex items-center justify-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline pt-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
