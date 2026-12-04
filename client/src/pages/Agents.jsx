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

const riskBadgeStyle = {
  SAFE: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
  WARNING: 'bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/30',
  DETENTION_RISK: 'bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30',
};

export default function Agents() {
  // --- State & API Logic ---
  const [activeTab, setActiveTab] = useState('shield');

  // 1. Detention Shield
  const [shieldData, setShieldData] = useState({ targetPercent: 75, semesterEndDate: null, subjects: [] });
  const [shieldLoading, setShieldLoading] = useState(true);
  const [shieldError, setShieldError] = useState('');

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
  }, [fetchDetentionShield]);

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
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Agentic Command Center
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-1">
          Deterministic projections, trip simulations, condonation staging &amp; cohort consensus
        </p>
      </div>

      {/* Sleek Pill Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-2xl bg-[#121418] border border-[#1F242D] gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.id
                  ? 'bg-[#1E6BFF] text-white shadow-sm shadow-[#1E6BFF]/25'
                  : 'text-[#9CA3AF] hover:text-white'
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
        <div className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Detention Shield</h2>
              <p className="tabular-nums text-xs text-[#9CA3AF] mt-0.5">
                100% deterministic max achievable attendance through semester end (Target: {shieldData.targetPercent}%)
              </p>
            </div>
            <button
              type="button"
              onClick={fetchDetentionShield}
              disabled={shieldLoading}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#0B0C10] hover:bg-white/[0.05] border border-[#1F242D] hover:border-[#2E3646] text-xs font-semibold text-[#9CA3AF] hover:text-white transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${shieldLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {shieldError && (
            <div className="p-3.5 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{shieldError}</span>
            </div>
          )}

          {shieldLoading ? (
            <div className="py-12 flex items-center justify-center text-[#9CA3AF] gap-2.5 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-[#1E6BFF]" />
              Calculating semester-end projections...
            </div>
          ) : shieldData.subjects.length === 0 ? (
            <p className="text-sm text-[#9CA3AF]">No subjects found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1F242D] text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                    <th className="pb-3 font-semibold">Subject</th>
                    <th className="pb-3 font-semibold">Current %</th>
                    <th className="pb-3 font-semibold">Remaining</th>
                    <th className="pb-3 font-semibold">Max Possible %</th>
                    <th className="pb-3 font-semibold">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F242D]">
                  {shieldData.subjects.map((sub) => (
                    <tr key={sub.subjectId} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">{sub.name}</p>
                        {sub.code && (
                          <span className="text-[11px] font-mono text-[#9CA3AF]">{sub.code}</span>
                        )}
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-white font-bold">
                        {sub.currentPercent}%
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-[#9CA3AF]">
                        {sub.remainingClasses}
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-white font-bold">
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
            className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-bold text-white">Trip Strategist</h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Simulate missing scheduled classes over a date range (holidays automatically excluded)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={tripForm.startDate}
                  onChange={(e) => setTripForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={tripForm.endDate}
                  onChange={(e) => setTripForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Note (Optional)
              </label>
              <input
                type="text"
                value={tripForm.note}
                onChange={(e) => setTripForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="e.g., Family wedding out of town"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>

            {tripError && (
              <div className="p-3.5 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs">
                {tripError}
              </div>
            )}

            <button
              type="submit"
              disabled={tripLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E6BFF] hover:bg-[#1557D6] text-white text-sm font-semibold shadow-lg shadow-[#1E6BFF]/20 transition-all disabled:opacity-60"
            >
              {tripLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Simulate Leave
            </button>
          </form>

          {tripResult && (
            <div className="bg-[#121418] border border-[#1F242D] rounded-2xl p-6 space-y-5">
              {/* Verdict Banner */}
              <div
                className={`p-5 rounded-2xl border flex items-start gap-3.5 ${
                  tripResult.safeToSkip
                    ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                    : 'bg-[#F43F5E]/10 border-[#F43F5E]/30 text-[#F43F5E]'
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
                  <p className="text-sm font-extrabold tracking-tight">
                    {tripResult.safeToSkip ? 'Safe to Skip' : 'Risky — Attendance Drops Below Target'}
                  </p>
                  <p className="text-xs text-white/90 leading-relaxed">{tripResult.advice}</p>
                  {tripResult.usedFallback && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/30 mt-1">
                      Deterministic Fallback Used
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#1F242D] text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                      <th className="pb-3 font-semibold">Subject</th>
                      <th className="pb-3 font-semibold">Missed</th>
                      <th className="pb-3 font-semibold">Before</th>
                      <th className="pb-3 font-semibold">After</th>
                      <th className="pb-3 font-semibold">Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F242D]">
                    {(tripResult.simulation?.results || []).map((r) => (
                      <tr key={r.subjectId} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 pr-4 font-semibold text-white">{r.name}</td>
                        <td className="tabular-nums py-3 pr-4 text-[#9CA3AF]">
                          {r.missedClasses}
                        </td>
                        <td className="tabular-nums py-3 pr-4 text-white">
                          {r.before?.percentage}%
                        </td>
                        <td className="tabular-nums py-3 pr-4 font-bold text-white">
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
        <div className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Medical / OD Condonation</h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Stage absent sessions in a date range as a PendingAction for HITL approval
            </p>
          </div>

          <form onSubmit={handleCondSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">Type</label>
                <select
                  value={condForm.type}
                  onChange={(e) => setCondForm((p) => ({ ...p, type: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF]"
                >
                  <option value="MEDICAL">MEDICAL</option>
                  <option value="ON_DUTY">ON_DUTY</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Start Date {condFile ? '(Optional if in doc)' : ''}
                </label>
                <input
                  type="date"
                  required={!condFile}
                  value={condForm.startDate}
                  onChange={(e) => setCondForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  End Date {condFile ? '(Optional if in doc)' : ''}
                </label>
                <input
                  type="date"
                  required={!condFile}
                  value={condForm.endDate}
                  onChange={(e) => setCondForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Reason
              </label>
              <input
                type="text"
                value={condForm.reason}
                onChange={(e) => setCondForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="e.g., Viral fever or Inter-college Hackathon"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Certificate / OD Letter (Optional image or PDF)
              </label>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setCondFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#9CA3AF] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border file:border-[#1F242D] file:bg-[#0B0C10] file:text-white hover:file:bg-white/[0.05] file:transition"
              />
            </div>

            {condError && (
              <div className="p-3.5 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs">
                {condError}
              </div>
            )}

            <button
              type="submit"
              disabled={condLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E6BFF] hover:bg-[#1557D6] text-white text-sm font-semibold shadow-lg shadow-[#1E6BFF]/20 transition-all disabled:opacity-60"
            >
              {condLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Stage Condonation Request
            </button>
          </form>

          {condResult && (
            <div className="p-4 rounded-xl bg-[#EAB308]/10 border border-[#EAB308]/30 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="tabular-nums text-xs font-bold text-[#EAB308]">
                  {condResult.status} &bull; {condResult.affectedCount} absent session(s)
                </span>
                <Link
                  to="/approvals"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E6BFF] hover:underline"
                >
                  Review in Approvals
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-xs text-white">{condResult.summary}</p>
            </div>
          )}
        </div>
      )}

      {/* 4. BATCH CONSENSUS REPORTER */}
      {activeTab === 'consensus' && (
        <div className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Batch Consensus Reporter</h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Report a cancelled class to notify your section cohort when consensus is reached
            </p>
          </div>

          <form onSubmit={handleConsensusSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm font-mono text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">Date</label>
                <input
                  type="date"
                  required
                  value={consensusForm.date}
                  onChange={(e) => setConsensusForm((p) => ({ ...p, date: e.target.value }))}
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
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
                  className="tabular-nums w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm font-mono text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Reported Status
                </label>
                <input
                  type="text"
                  value={consensusForm.reportedStatus}
                  onChange={(e) =>
                    setConsensusForm((p) => ({ ...p, reportedStatus: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-[#9CA3AF] cursor-pointer">
              <input
                type="checkbox"
                checked={consensusForm.forceConsensus}
                onChange={(e) =>
                  setConsensusForm((p) => ({ ...p, forceConsensus: e.target.checked }))
                }
                className="accent-[#1E6BFF]"
              />
              Force Consensus (Demo) — trigger classmate alerts immediately
            </label>

            {consensusError && (
              <div className="p-3.5 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-xs">
                {consensusError}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={consensusLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E6BFF] hover:bg-[#1557D6] text-white text-sm font-semibold shadow-lg shadow-[#1E6BFF]/20 transition-all disabled:opacity-60"
              >
                {consensusLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Consensus Report
              </button>
            </div>
          </form>

          {consensusResult && (
            <div className="p-4 rounded-xl bg-[#0B0C10] border border-[#1F242D] flex items-center justify-between text-sm">
              <div>
                <p className="text-white font-semibold">
                  Consensus Reached:{' '}
                  <span
                    className={
                      consensusResult.consensusReached ? 'text-[#10B981]' : 'text-[#EAB308]'
                    }
                  >
                    {consensusResult.consensusReached ? 'Yes' : 'No (Waiting for more reports)'}
                  </span>
                </p>
                <p className="tabular-nums text-xs text-[#9CA3AF] mt-0.5">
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
