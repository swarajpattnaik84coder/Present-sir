import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Sparkles, Loader2, AlertCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const fillDemoCredentials = () => {
    setEmail('demo@presentsir.app');
    setPassword('Password123!');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3E9D2] dark:bg-[#0E1718] text-[#132224] dark:text-[#F3E9D2] flex items-center justify-center p-4 transition-colors duration-200">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        className="fixed top-4 right-4 p-2.5 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-[#132224] dark:text-[#F3E9D2] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none transition-all"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4 text-[#EAB308]" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FF5733] dark:bg-[#FF6542] text-white border border-[#132224] dark:border-white/15 shadow-[3px_3px_0px_#132224] dark:shadow-none mb-1">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Present <span className="text-[#FF5733] dark:text-[#FF6542]">Sir</span>
          </h1>
          <p className="text-sm text-[#4E6264] dark:text-[#94ABA8]">
            Sign in to your deterministic attendance co-pilot
          </p>
        </div>

        {/* Editorial Auth Card */}
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] rounded-2xl p-6 sm:p-8 shadow-[4px_4px_0px_#D8CCB2] dark:shadow-2xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              Welcome back
            </h2>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1] border border-[#4A827D]/30 dark:border-[#5FA8A1]/30 hover:border-[#132224] dark:hover:border-[#5FA8A1] transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Fill Demo Credentials
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="demo@presentsir.app"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white font-semibold text-sm border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#4E6264] dark:text-[#94ABA8] pt-3 border-t border-[#D8CCB2] dark:border-[#24383B]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="text-[#FF5733] dark:text-[#FF6542] hover:underline font-bold"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
