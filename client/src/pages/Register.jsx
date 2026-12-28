import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, AlertCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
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
    semesterStartDate: '',
    semesterEndDate: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (
      form.semesterStartDate &&
      form.semesterEndDate &&
      form.semesterStartDate > form.semesterEndDate
    ) {
      setError('Semester start date must be on or before semester end date.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        ...form,
        semester: Number(form.semester) || 1,
        targetPercent: Number(form.targetPercent) || 75,
        semesterStartDate: form.semesterStartDate || null,
        semesterEndDate: form.semesterEndDate || null,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3E9D2] dark:bg-[#0E1718] text-[#132224] dark:text-[#F3E9D2] flex items-center justify-center p-4 py-10 transition-colors duration-200">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        className="fixed top-4 right-4 p-2.5 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-[#132224] dark:text-[#F3E9D2] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none transition-all"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4 text-[#EAB308]" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FF5733] dark:bg-[#FF6542] text-white border border-[#132224] dark:border-white/15 shadow-[3px_3px_0px_#132224] dark:shadow-none mb-1">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Join Present <span className="text-[#FF5733] dark:text-[#FF6542]">Sir</span>
          </h1>
          <p className="text-sm text-[#4E6264] dark:text-[#94ABA8]">
            Create your student profile for cohort &amp; attendance tracking
          </p>
        </div>

        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] rounded-2xl p-6 sm:p-8 shadow-[4px_4px_0px_#D8CCB2] dark:shadow-2xl space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Swaraj Demo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@college.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  College ID
                </label>
                <input
                  type="text"
                  name="collegeId"
                  value={form.collegeId}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Semester
                </label>
                <input
                  type="number"
                  name="semester"
                  min={1}
                  max={12}
                  value={form.semester}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Section
                </label>
                <input
                  type="text"
                  name="section"
                  value={form.section}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Target Attendance (%)
                </label>
                <input
                  type="number"
                  name="targetPercent"
                  min={1}
                  max={100}
                  value={form.targetPercent}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Semester Start Date
                </label>
                <input
                  type="date"
                  name="semesterStartDate"
                  value={form.semesterStartDate}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition dark:[color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Semester End Date
                </label>
                <input
                  type="date"
                  name="semesterEndDate"
                  value={form.semesterEndDate}
                  onChange={handleChange}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542] transition dark:[color-scheme:dark]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white font-semibold text-sm border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-60"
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

          <p className="text-center text-xs text-[#4E6264] dark:text-[#94ABA8] pt-3 border-t border-[#D8CCB2] dark:border-[#24383B]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-[#FF5733] dark:text-[#FF6542] hover:underline font-bold"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
