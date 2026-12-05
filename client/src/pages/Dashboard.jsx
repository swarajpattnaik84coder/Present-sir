import { useEffect, useState, useCallback } from 'react';
import {
  Pencil,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  BookOpen,
  Target,
  X,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import api from '../api/axios.js';

const statusConfig = {
  SAFE: {
    label: 'SAFE',
    badge:
      'bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1] border-[#4A827D]/30 dark:border-[#5FA8A1]/30',
    bar: 'bg-[#4A827D] dark:bg-[#5FA8A1]',
    text: 'text-[#4A827D] dark:text-[#5FA8A1]',
    calloutBg:
      'bg-[#4A827D]/10 dark:bg-[#5FA8A1]/10 border-[#4A827D]/25 dark:border-[#5FA8A1]/25 text-[#4A827D] dark:text-[#5FA8A1]',
  },
  ON_TARGET: {
    label: 'ON_TARGET',
    badge:
      'bg-[#D9822B]/15 dark:bg-[#EAB308]/15 text-[#D9822B] dark:text-[#EAB308] border-[#D9822B]/30 dark:border-[#EAB308]/30',
    bar: 'bg-[#D9822B] dark:bg-[#EAB308]',
    text: 'text-[#D9822B] dark:text-[#EAB308]',
    calloutBg:
      'bg-[#D9822B]/10 dark:bg-[#EAB308]/10 border-[#D9822B]/25 dark:border-[#EAB308]/25 text-[#D9822B] dark:text-[#EAB308]',
  },
  DANGER: {
    label: 'DANGER',
    badge:
      'bg-[#D93829]/15 dark:bg-[#F43F5E]/15 text-[#D93829] dark:text-[#F43F5E] border-[#D93829]/30 dark:border-[#F43F5E]/30',
    bar: 'bg-[#D93829] dark:bg-[#F43F5E]',
    text: 'text-[#D93829] dark:text-[#F43F5E]',
    calloutBg:
      'bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border-[#D93829]/25 dark:border-[#F43F5E]/25 text-[#D93829] dark:text-[#F43F5E]',
  },
  NO_CLASSES: {
    label: 'NO_CLASSES',
    badge:
      'bg-[#F3E9D2] dark:bg-[#0E1718] text-[#4E6264] dark:text-[#94ABA8] border-[#D8CCB2] dark:border-[#24383B]',
    bar: 'bg-[#4E6264] dark:bg-[#94ABA8]',
    text: 'text-[#4E6264] dark:text-[#94ABA8]',
    calloutBg:
      'bg-[#F3E9D2] dark:bg-[#0E1718] border-[#D8CCB2] dark:border-[#24383B] text-[#4E6264] dark:text-[#94ABA8]',
  },
};

export default function Dashboard() {
  const [targetPercent, setTargetPercent] = useState(75);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit Baseline modal state
  const [editingSubject, setEditingSubject] = useState(null);
  const [baselineForm, setBaselineForm] = useState({ initialAttended: 0, initialConducted: 0 });
  const [savingBaseline, setSavingBaseline] = useState(false);
  const [baselineError, setBaselineError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/attendance/dashboard');
      setTargetPercent(res.data.targetPercent || 75);
      setSubjects(res.data.subjects || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const totalAttended = subjects.reduce((sum, s) => sum + (s.attended || 0), 0);
  const totalConducted = subjects.reduce((sum, s) => sum + (s.conducted || 0), 0);
  const overallPercent =
    totalConducted > 0 ? Math.round((totalAttended / totalConducted) * 10000) / 100 : 0;
  const dangerCount = subjects.filter((s) => s.status === 'DANGER').length;

  const openEditBaseline = (subject) => {
    setEditingSubject(subject);
    setBaselineForm({
      initialAttended: subject.initialAttended ?? 0,
      initialConducted: subject.initialConducted ?? 0,
    });
    setBaselineError('');
  };

  const handleSaveBaseline = async (e) => {
    e.preventDefault();
    if (!editingSubject) return;

    const attended = Number(baselineForm.initialAttended);
    const conducted = Number(baselineForm.initialConducted);

    if (attended < 0 || conducted < 0 || attended > conducted) {
      setBaselineError('Initial attended must be between 0 and initial conducted.');
      return;
    }

    setSavingBaseline(true);
    setBaselineError('');
    try {
      const res = await api.put(`/attendance/baseline/${editingSubject._id}`, {
        initialAttended: attended,
        initialConducted: conducted,
      });
      const updated = res.data.subject;
      setSubjects((prev) =>
        prev.map((s) => (s._id === updated._id ? { ...s, ...updated } : s))
      );
      setEditingSubject(null);
    } catch (err) {
      setBaselineError(err.response?.data?.error || 'Failed to update baseline.');
    } finally {
      setSavingBaseline(false);
    }
  };

  const getMathCallout = (sub) => {
    if (sub.status === 'NO_CLASSES') {
      return 'No classes conducted yet';
    }
    if (sub.status === 'SAFE') {
      if (sub.maxSafeSkips > 0) {
        return `Safe to skip ${sub.maxSafeSkips} class${sub.maxSafeSkips === 1 ? '' : 'es'}`;
      }
      return 'On the edge — attend next class';
    }
    if (sub.status === 'ON_TARGET') {
      return `At ${targetPercent}% — attend next class`;
    }
    if (sub.classesRequired === null) {
      return `Target ${targetPercent}% unreachable`;
    }
    return `Attend next ${sub.classesRequired} class${sub.classesRequired === 1 ? '' : 'es'} for ${targetPercent}%`;
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
            Attendance Dashboard
          </h1>
          <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] mt-1">
            Deterministic projections across your enrolled subjects
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#4E6264] dark:text-[#94ABA8] text-xs font-semibold mb-3">
            <span>Overall %</span>
            <span className="p-1.5 rounded-lg bg-[#FF5733]/12 dark:bg-[#FF6542]/15 text-[#FF5733] dark:text-[#FF6542]">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display tabular-nums text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
            {overallPercent}%
          </p>
          <p className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8] mt-1.5">
            {totalAttended} / {totalConducted} total classes
          </p>
        </div>

        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#4E6264] dark:text-[#94ABA8] text-xs font-semibold mb-3">
            <span>Target %</span>
            <span className="p-1.5 rounded-lg bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1]">
              <Target className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display tabular-nums text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
            {targetPercent}%
          </p>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-1.5">Minimum threshold</p>
        </div>

        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#4E6264] dark:text-[#94ABA8] text-xs font-semibold mb-3">
            <span>Subjects Tracked</span>
            <span className="p-1.5 rounded-lg bg-[#F3E9D2] dark:bg-[#0E1718] text-[#4E6264] dark:text-[#94ABA8] border border-[#D8CCB2] dark:border-[#24383B]">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display tabular-nums text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
            {subjects.length}
          </p>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-1.5">Active this semester</p>
        </div>

        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#4E6264] dark:text-[#94ABA8] text-xs font-semibold mb-3">
            <span>At-Risk Count</span>
            <span
              className={`p-1.5 rounded-lg ${
                dangerCount > 0
                  ? 'bg-[#D93829]/15 dark:bg-[#F43F5E]/15 text-[#D93829] dark:text-[#F43F5E]'
                  : 'bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1]'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
            </span>
          </div>
          <p
            className={`font-display tabular-nums text-3xl font-bold tracking-tight ${
              dangerCount > 0
                ? 'text-[#D93829] dark:text-[#F43F5E]'
                : 'text-[#4A827D] dark:text-[#5FA8A1]'
            }`}
          >
            {dangerCount}
          </p>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-1.5">
            {dangerCount > 0 ? 'Below target threshold' : 'All subjects on track'}
          </p>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-sm font-medium flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && subjects.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 rounded-2xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] animate-pulse"
            />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] rounded-2xl p-12 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#4E6264] dark:text-[#94ABA8] mx-auto" />
          <p className="font-display text-[#132224] dark:text-[#F3E9D2] font-bold">
            No subjects found
          </p>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8]">
            Use the Import tab to extract your timetable or seed demo data.
          </p>
        </div>
      ) : (
        /* Subject Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subjects.map((sub) => {
            const cfg = statusConfig[sub.status] || statusConfig.NO_CLASSES;
            const progressWidth = Math.min(100, Math.max(0, sub.percentage || 0));

            return (
              <div
                key={sub._id}
                className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      {sub.code && (
                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-[#4E6264] dark:text-[#94ABA8]">
                          {sub.code}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${cfg.badge}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2] truncate">
                      {sub.name}
                    </h3>
                    {sub.faculty && (
                      <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] truncate">
                        {sub.faculty}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-display tabular-nums text-3xl sm:text-4xl font-bold tracking-tight ${cfg.text}`}
                    >
                      {sub.percentage}%
                    </span>
                    <p className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5 font-semibold">
                      {sub.attended} / {sub.conducted}
                    </p>
                  </div>
                </div>

                {/* Progress Bar with Target Marker */}
                <div className="space-y-3">
                  <div className="relative h-2.5 w-full rounded-full bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                      style={{ width: `${progressWidth}%` }}
                    />
                    {/* Target Threshold Marker */}
                    <div
                      className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-[#132224]/70 dark:bg-[#F3E9D2]/70 rounded-full"
                      style={{ left: `${Math.min(100, Math.max(0, targetPercent))}%` }}
                      title={`Target: ${targetPercent}%`}
                    />
                  </div>

                  {/* High-Contrast Bottom Callout Strip */}
                  <div className="flex items-center justify-between gap-2.5 pt-1">
                    <div
                      className={`tabular-nums text-xs font-semibold px-3 py-1.5 rounded-xl border ${cfg.calloutBg}`}
                    >
                      {getMathCallout(sub)}
                    </div>

                    <button
                      onClick={() => openEditBaseline(sub)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] px-3 py-1.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] transition-all shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit Baseline
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Baseline Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 bg-[#132224]/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FAF4E6] dark:bg-[#152224] border border-[#132224] dark:border-[#24383B] rounded-2xl p-6 shadow-[6px_6px_0px_#132224] dark:shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
                  Edit Mid-Semester Baseline
                </h2>
                <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-1">
                  {editingSubject.name} ({editingSubject.code})
                </p>
              </div>
              <button
                onClick={() => setEditingSubject(null)}
                className="p-1.5 rounded-lg text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {baselineError && (
              <div className="p-3 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
                {baselineError}
              </div>
            )}

            <form onSubmit={handleSaveBaseline} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                    Initial Attended
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={baselineForm.initialAttended}
                    onChange={(e) =>
                      setBaselineForm((prev) => ({ ...prev, initialAttended: e.target.value }))
                    }
                    className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                    Initial Conducted
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={baselineForm.initialConducted}
                    onChange={(e) =>
                      setBaselineForm((prev) => ({ ...prev, initialConducted: e.target.value }))
                    }
                    className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                  />
                </div>
              </div>

              <p className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8]">
                Tracked sessions ({editingSubject.trackedAttended || 0}/
                {editingSubject.trackedConducted || 0}) are automatically combined with this baseline.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBaseline}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none flex items-center gap-2 disabled:opacity-60 transition"
                >
                  {savingBaseline && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Baseline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
