import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Plane,
  FileHeart,
  Users,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

const riskBadgeStyle = {
  SAFE: 'bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1] border-[#4A827D]/30 dark:border-[#5FA8A1]/30',
  WARNING: 'bg-[#D9822B]/15 dark:bg-[#EAB308]/15 text-[#D9822B] dark:text-[#EAB308] border-[#D9822B]/30 dark:border-[#EAB308]/30',
  DETENTION_RISK: 'bg-[#D93829]/15 dark:bg-[#F43F5E]/15 text-[#D93829] dark:text-[#F43F5E] border-[#D93829]/30 dark:border-[#F43F5E]/30',
};

export default function Agents() {
  const { updateProfile } = useAuth();
  // --- State & API Logic ---
  const [activeTab, setActiveTab] = useState('shield');

  // 1. Detention Shield
  const [shieldData, setShieldData] = useState({
    targetPercent: 75,
    semesterStartDate: null,
    semesterEndDate: null,
    subjects: [],
  });
  const [shieldLoading, setShieldLoading] = useState(true);
  const [shieldError, setShieldError] = useState('');
  const [quickSemDates, setQuickSemDates] = useState({
    semesterStartDate: '',
    semesterEndDate: '',
  });
  const [savingSemDates, setSavingSemDates] = useState(false);

  // 2. Trip Strategist
  const [tripForm, setTripForm] = useState({ startDate: '', endDate: '', note: '' });
  const [tripLoading, setTripLoading] = useState(false);
  const [tripError, setTripError] = useState('');
  const [tripResult, setTripResult] = useState(null);

  // 3. Medical / OD Condonation
  const [condForm, setCondForm] = useState({
    type: 'MEDICAL',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [condFile, setCondFile] = useState(null);
  const [condLoading, setCondLoading] = useState(false);
  const [condError, setCondError] = useState('');
  const [condResult, setCondResult] = useState(null);

  // 4. Batch Consensus Reporter
  const [consensusForm, setConsensusForm] = useState({
    subjectCode: '',
    date: '',
    startTime: '',
    reportedStatus: 'CANCELLED',
    forceConsensus: false,
  });
  const [consensusLoading, setConsensusLoading] = useState(false);
  const [consensusError, setConsensusError] = useState('');
  const [consensusResult, setConsensusResult] = useState(null);

  const fetchDetentionShield = useCallback(async () => {
    setShieldLoading(true);
    setShieldError('');
    try {
      const res = await api.get('/agents/detention-shield');
      setShieldData(res.data);
    } catch (err) {
      setShieldError(err.response?.data?.error || 'Failed to load Detention Shield.');
    } finally {
      setShieldLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDetentionShield();
    const handleSemesterUpdated = () => fetchDetentionShield();
    window.addEventListener('semester:updated', handleSemesterUpdated);
    return () => window.removeEventListener('semester:updated', handleSemesterUpdated);
  }, [fetchDetentionShield]);

  const handleQuickSaveSemesterDates = async (e) => {
    e.preventDefault();
    if (!quickSemDates.semesterEndDate) {
      setShieldError('Please select a semester end date.');
      return;
    }
    if (
      quickSemDates.semesterStartDate &&
      quickSemDates.semesterStartDate > quickSemDates.semesterEndDate
    ) {
      setShieldError('Semester start date must be on or before semester end date.');
      return;
    }
    setSavingSemDates(true);
    setShieldError('');
    try {
      await updateProfile({
        semesterStartDate: quickSemDates.semesterStartDate || null,
        semesterEndDate: quickSemDates.semesterEndDate,
      });
      await fetchDetentionShield();
    } catch (err) {
      setShieldError(err.response?.data?.error || 'Failed to save semester dates.');
    } finally {
      setSavingSemDates(false);
    }
  };

  const handleTripSubmit = async (e) => {
    e.preventDefault();
    setTripLoading(true);
    setTripError('');
    setTripResult(null);
    try {
      const res = await api.post('/agents/trip-strategist', tripForm);
      setTripResult(res.data);
    } catch (err) {
      setTripError(err.response?.data?.error || 'Failed to simulate absence range.');
    } finally {
      setTripLoading(false);
    }
  };

  const handleCondSubmit = async (e) => {
    e.preventDefault();
    setCondLoading(true);
    setCondError('');
    setCondResult(null);
    try {
      let res;
      if (condFile) {
        const formData = new FormData();
        formData.append('type', condForm.type);
        if (condForm.startDate) formData.append('startDate', condForm.startDate);
        if (condForm.endDate) formData.append('endDate', condForm.endDate);
        if (condForm.reason) formData.append('reason', condForm.reason);
        formData.append('file', condFile);
        res = await api.post('/agents/condonation', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.post('/agents/condonation', condForm);
      }
      setCondResult(res.data);
      window.dispatchEvent(new Event('pending:updated'));
    } catch (err) {
      setCondError(err.response?.data?.error || 'Failed to stage condonation request.');
    } finally {
      setCondLoading(false);
    }
  };

  const handleConsensusSubmit = async (e) => {
    e.preventDefault();
    setConsensusLoading(true);
    setConsensusError('');
    setConsensusResult(null);
    try {
      const res = await api.post('/agents/batch-consensus/report', consensusForm);
      setConsensusResult(res.data);
      window.dispatchEvent(new Event('pending:updated'));
    } catch (err) {
      setConsensusError(err.response?.data?.error || 'Failed to submit batch consensus report.');
    } finally {
      setConsensusLoading(false);
    }
  };

  const tabs = [
    { id: 'shield', label: 'Detention Shield', icon: Shield },
    { id: 'trip', label: 'Trip Strategist', icon: Plane },
    { id: 'condonation', label: 'Condonation', icon: FileHeart },
    { id: 'consensus', label: 'Batch Consensus', icon: Users },
  ];

  // --- UI ---
  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
          Agentic Command Center
        </h1>
        <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] mt-1">
          Deterministic projections, trip simulations, condonation staging &amp; cohort consensus
        </p>
      </div>

      {/* Sleek Pill Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-2xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.id
                  ? 'bg-[#FF5733] dark:bg-[#FF6542] text-white border border-[#132224] dark:border-transparent'
                  : 'text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. DETENTION SHIELD */}
      {activeTab === 'shield' && (
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
                Detention Shield
              </h2>
              <p className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5">
                100% deterministic max achievable attendance through semester end (Target: {shieldData.targetPercent}%)
              </p>
            </div>
            <button
              type="button"
              onClick={fetchDetentionShield}
              disabled={shieldLoading}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${shieldLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {shieldError && (
            <div className="p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{shieldError}</span>
            </div>
          )}

          {!shieldLoading && !shieldData.semesterEndDate && (
            <form
              onSubmit={handleQuickSaveSemesterDates}
              className="p-4 rounded-xl bg-[#D9822B]/10 dark:bg-[#EAB308]/10 border border-[#D9822B]/35 dark:border-[#EAB308]/30 space-y-3"
            >
              <div className="flex items-start gap-2.5 text-xs text-[#D9822B] dark:text-[#EAB308] font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Set your semester end date to calculate remaining scheduled classes and accurate
                  max achievable attendance.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1">
                    Semester Start (optional)
                  </label>
                  <input
                    type="date"
                    value={quickSemDates.semesterStartDate}
                    onChange={(e) =>
                      setQuickSemDates((prev) => ({ ...prev, semesterStartDate: e.target.value }))
                    }
                    className="tabular-nums w-full px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1">
                    Semester End *
                  </label>
                  <input
                    type="date"
                    required
                    value={quickSemDates.semesterEndDate}
                    onChange={(e) =>
                      setQuickSemDates((prev) => ({ ...prev, semesterEndDate: e.target.value }))
                    }
                    className="tabular-nums w-full px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSemDates}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingSemDates && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save &amp; Recalculate
                </button>
              </div>
            </form>
          )}

          {shieldLoading ? (
            <div className="py-12 flex items-center justify-center text-[#4E6264] dark:text-[#94ABA8] gap-2.5 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-[#FF5733] dark:text-[#FF6542]" />
              Calculating semester-end projections...
            </div>
          ) : shieldData.subjects.length === 0 ? (
            <p className="text-sm text-[#4E6264] dark:text-[#94ABA8]">No subjects found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D8CCB2] dark:border-[#24383B] text-[11px] uppercase tracking-wider text-[#4E6264] dark:text-[#94ABA8]">
                    <th className="pb-3 font-bold">Subject</th>
                    <th className="pb-3 font-bold">Current %</th>
                    <th className="pb-3 font-bold">Remaining</th>
                    <th className="pb-3 font-bold">Max Possible %</th>
                    <th className="pb-3 font-bold">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8CCB2] dark:divide-[#24383B]">
                  {shieldData.subjects.map((sub) => (
                    <tr key={sub.subjectId} className="hover:bg-[#F3E9D2]/60 dark:hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-[#132224] dark:text-[#F3E9D2]">{sub.name}</p>
                        {sub.code && (
                          <span className="text-[11px] font-mono text-[#4E6264] dark:text-[#94ABA8]">
                            {sub.code}
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-[#132224] dark:text-[#F3E9D2] font-bold">
                        {sub.currentPercent}%
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-[#4E6264] dark:text-[#94ABA8]">
                        {sub.remainingClasses}
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-[#132224] dark:text-[#F3E9D2] font-bold">
                        {sub.maxPossiblePercent}%
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full border ${
                            riskBadgeStyle[sub.riskLevel] || riskBadgeStyle.SAFE
                          }`}
                        >
                          {sub.riskLevel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2. TRIP STRATEGIST */}
      {activeTab === 'trip' && (
        <div className="space-y-6">
          <form
            onSubmit={handleTripSubmit}
            className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
                Trip Strategist
              </h2>
              <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5">
                Simulate missing scheduled classes over a date range (holidays automatically excluded)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={tripForm.startDate}
                  onChange={(e) => setTripForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={tripForm.endDate}
                  onChange={(e) => setTripForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                Note (Optional)
              </label>
              <input
                type="text"
                value={tripForm.note}
                onChange={(e) => setTripForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="e.g., Family wedding out of town"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
              />
            </div>

            {tripError && (
              <div className="p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
                {tripError}
              </div>
            )}

            <button
              type="submit"
              disabled={tripLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-sm font-semibold border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all disabled:opacity-60"
            >
              {tripLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Simulate Leave
            </button>
          </form>

          {tripResult && (
            <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-6 space-y-5">
              {/* Verdict Banner */}
              <div
                className={`p-5 rounded-2xl border flex items-start gap-3.5 ${
                  tripResult.safeToSkip
                    ? 'bg-[#4A827D]/12 dark:bg-[#5FA8A1]/15 border-[#4A827D]/35 dark:border-[#5FA8A1]/30 text-[#4A827D] dark:text-[#5FA8A1]'
                    : 'bg-[#D93829]/10 dark:bg-[#F43F5E]/12 border-[#D93829]/35 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E]'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {tripResult.safeToSkip ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <p className="font-display text-sm font-bold tracking-tight">
                    {tripResult.safeToSkip ? 'Safe to Skip' : 'Risky — Attendance Drops Below Target'}
                  </p>
                  <p className="text-xs text-[#132224] dark:text-[#F3E9D2]/90 leading-relaxed">
                    {tripResult.advice}
                  </p>
                  {tripResult.usedFallback && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D9822B]/15 dark:bg-[#EAB308]/15 text-[#D9822B] dark:text-[#EAB308] border border-[#D9822B]/30 dark:border-[#EAB308]/30 mt-1">
                      Deterministic Fallback Used
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#D8CCB2] dark:border-[#24383B] text-[11px] uppercase tracking-wider text-[#4E6264] dark:text-[#94ABA8]">
                      <th className="pb-3 font-bold">Subject</th>
                      <th className="pb-3 font-bold">Missed</th>
                      <th className="pb-3 font-bold">Before</th>
                      <th className="pb-3 font-bold">After</th>
                      <th className="pb-3 font-bold">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CCB2] dark:divide-[#24383B]">
                    {(tripResult.simulation?.results || []).map((r) => (
                      <tr key={r.subjectId} className="hover:bg-[#F3E9D2]/60 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 pr-4 font-bold text-[#132224] dark:text-[#F3E9D2]">
                          {r.name}
                        </td>
                        <td className="tabular-nums py-3 pr-4 text-[#4E6264] dark:text-[#94ABA8]">
                          {r.missedClasses}
                        </td>
                        <td className="tabular-nums py-3 pr-4 text-[#132224] dark:text-[#F3E9D2]">
                          {r.before?.percentage}%
                        </td>
                        <td className="tabular-nums py-3 pr-4 font-bold text-[#132224] dark:text-[#F3E9D2]">
                          {r.after?.percentage}%
                        </td>
                        <td className="py-3">
                          <span
                            className={`text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                              r.safeToSkip
                                ? riskBadgeStyle.SAFE
                                : riskBadgeStyle.DETENTION_RISK
                            }`}
                          >
                            {r.after?.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MEDICAL / OD CONDONATION */}
      {activeTab === 'condonation' && (
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              Medical / OD Condonation
            </h2>
            <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5">
              Stage absent sessions in a date range as a PendingAction for HITL approval
            </p>
          </div>

          <form onSubmit={handleCondSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Type
                </label>
                <select
                  value={condForm.type}
                  onChange={(e) => setCondForm((p) => ({ ...p, type: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                >
                  <option value="MEDICAL">MEDICAL</option>
                  <option value="ON_DUTY">ON_DUTY</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Start Date {condFile ? '(Optional if in doc)' : ''}
                </label>
                <input
                  type="date"
                  required={!condFile}
                  value={condForm.startDate}
                  onChange={(e) => setCondForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  End Date {condFile ? '(Optional if in doc)' : ''}
                </label>
                <input
                  type="date"
                  required={!condFile}
                  value={condForm.endDate}
                  onChange={(e) => setCondForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                Reason
              </label>
              <input
                type="text"
                value={condForm.reason}
                onChange={(e) => setCondForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="e.g., Viral fever or Inter-college Hackathon"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] placeholder-[#4E6264]/60 dark:placeholder-[#94ABA8]/50 focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                Certificate / OD Letter (Optional image or PDF)
              </label>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setCondFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#4E6264] dark:text-[#94ABA8] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border file:border-[#D8CCB2] dark:file:border-[#24383B] file:bg-[#F3E9D2] dark:file:bg-[#0E1718] file:text-[#132224] dark:file:text-[#F3E9D2] file:font-semibold hover:file:border-[#132224] dark:hover:file:border-[#FF6542] file:transition"
              />
            </div>

            {condError && (
              <div className="p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
                {condError}
              </div>
            )}

            <button
              type="submit"
              disabled={condLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-sm font-semibold border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all disabled:opacity-60"
            >
              {condLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Stage Condonation Request
            </button>
          </form>

          {condResult && (
            <div className="p-4 rounded-xl bg-[#D9822B]/12 dark:bg-[#EAB308]/10 border border-[#D9822B]/35 dark:border-[#EAB308]/30 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="tabular-nums text-xs font-bold text-[#D9822B] dark:text-[#EAB308]">
                  {condResult.status} &bull; {condResult.affectedCount} absent session(s)
                </span>
                <Link
                  to="/approvals"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5733] dark:text-[#FF6542] hover:underline"
                >
                  Review in Approvals
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-xs text-[#132224] dark:text-[#F3E9D2]">{condResult.summary}</p>
            </div>
          )}
        </div>
      )}

      {/* 4. BATCH CONSENSUS REPORTER */}
      {activeTab === 'consensus' && (
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2]">
              Batch Consensus Reporter
            </h2>
            <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5">
              Report a cancelled class to notify your section cohort when consensus is reached
            </p>
          </div>

          <form onSubmit={handleConsensusSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Subject Code
                </label>
                <input
                  type="text"
                  required
                  value={consensusForm.subjectCode}
                  onChange={(e) =>
                    setConsensusForm((p) => ({ ...p, subjectCode: e.target.value }))
                  }
                  placeholder="CS501"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm font-mono text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={consensusForm.date}
                  onChange={(e) => setConsensusForm((p) => ({ ...p, date: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Start Time (HH:MM)
                </label>
                <input
                  type="text"
                  required
                  value={consensusForm.startTime}
                  onChange={(e) =>
                    setConsensusForm((p) => ({ ...p, startTime: e.target.value }))
                  }
                  placeholder="09:00"
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm font-mono text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1.5">
                  Reported Status
                </label>
                <input
                  type="text"
                  value={consensusForm.reportedStatus}
                  onChange={(e) =>
                    setConsensusForm((p) => ({ ...p, reportedStatus: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-sm text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#4E6264] dark:text-[#94ABA8] cursor-pointer">
              <input
                type="checkbox"
                checked={consensusForm.forceConsensus}
                onChange={(e) =>
                  setConsensusForm((p) => ({ ...p, forceConsensus: e.target.checked }))
                }
                className="accent-[#FF5733] dark:accent-[#FF6542]"
              />
              Force Consensus (Demo) — trigger classmate alerts immediately
            </label>

            {consensusError && (
              <div className="p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium">
                {consensusError}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={consensusLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-sm font-semibold border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all disabled:opacity-60"
              >
                {consensusLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Consensus Report
              </button>
            </div>
          </form>

          {consensusResult && (
            <div className="p-4 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] flex items-center justify-between text-sm">
              <div>
                <p className="text-[#132224] dark:text-[#F3E9D2] font-bold">
                  Consensus Reached:{' '}
                  <span
                    className={
                      consensusResult.consensusReached
                        ? 'text-[#4A827D] dark:text-[#5FA8A1]'
                        : 'text-[#D9822B] dark:text-[#EAB308]'
                    }
                  >
                    {consensusResult.consensusReached ? 'Yes' : 'No (Waiting for more reports)'}
                  </span>
                </p>
                <p className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8] mt-0.5">
                  Classmate Alerts Created: {consensusResult.alertsCreated}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
