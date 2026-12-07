import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Loader2, Eye, EyeOff, Recycle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth, ROLE_HOME_ROUTES } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(ROLE_HOME_ROUTES[user.role] || '/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
      navigate(ROLE_HOME_ROUTES[loggedInUser.role] || '/', { replace: true });
    } catch (err) {
      const msg = err.message || 'Invalid email or password';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-beige-100">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-14 px-4 sm:px-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-beige-300 overflow-hidden animate-fade-up">
          <div className="bg-forest-900 text-white px-7 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold font-display">Welcome Back</h1>
              <p className="text-sm text-leaf-200 mt-1">Sign in to your GreenLoop account</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-leaf-400 text-forest-950 flex items-center justify-center">
              <Recycle className="w-6 h-6" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-5">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-forest-900">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Login
                </>
              )}
            </button>

            <p className="text-center text-sm text-stone-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-bold text-forest-800 hover:underline">
                Register now
              </Link>
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
