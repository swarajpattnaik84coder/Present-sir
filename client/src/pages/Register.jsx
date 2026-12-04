import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    collegeId: 'COL001',
    department: 'Computer Science',
    semester: 5,
    section: 'A',
    targetPercent: 75,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        ...form,
        semester: Number(form.semester) || 1,
        targetPercent: Number(form.targetPercent) || 75,
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen text-white flex items-center justify-center p-4 py-10 overflow-hidden">
      {/* Subtle Electric Blue Accent Glow */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[340px] rounded-full bg-[#1E6BFF]/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-lg space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1E6BFF] to-[#1557D6] text-white shadow-lg shadow-[#1E6BFF]/25 ring-1 ring-white/15 mb-1">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Join Present <span className="text-[#1E6BFF]">Sir</span>
          </h1>
          <p className="text-sm text-[#9CA3AF]">
            Create your student profile for cohort &amp; attendance tracking
          </p>
        </div>

        <div className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Swaraj Demo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@college.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  College ID
                </label>
                <input
                  type="text"
                  name="collegeId"
                  value={form.collegeId}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Semester
                </label>
                <input
                  type="number"
                  name="semester"
                  min={1}
                  max={12}
                  value={form.semester}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Section
                </label>
                <input
                  type="text"
                  name="section"
                  value={form.section}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Target Attendance (%)
                </label>
                <input
                  type="number"
                  name="targetPercent"
                  min={1}
                  max={100}
                  value={form.targetPercent}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1E6BFF] hover:bg-[#1557D6] text-white font-semibold text-sm shadow-lg shadow-[#1E6BFF]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#9CA3AF] pt-3 border-t border-[#1F242D]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#1E6BFF] hover:underline font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
