import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  FileText,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import IngestEditor from '../components/IngestEditor.jsx';

export default function Import() {
  const { user } = useAuth();

  // --- State & API Logic ---
  const [activeTab, setActiveTab] = useState('timetable');

  // Timetable state
  const [ttFiles, setTtFiles] = useState([]);
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [section, setSection] = useState('');
  const [filterHint, setFilterHint] = useState('');
  const [ttLoading, setTtLoading] = useState(false);
  const [ttError, setTtError] = useState('');
  const [ttStaged, setTtStaged] = useState(null); // { pendingActionId, payload }
  const [ttSuccess, setTtSuccess] = useState('');

  // Holiday state
  const [holFiles, setHolFiles] = useState([]);
  const [holLoading, setHolLoading] = useState(false);
  const [holError, setHolError] = useState('');
  const [holStaged, setHolStaged] = useState(null); // { pendingActionId, payload }
  const [holSuccess, setHolSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setDepartment((prev) => prev || user.department || '');
      setSemester((prev) => prev || (user.semester != null ? String(user.semester) : ''));
      setSection((prev) => prev || user.section || '');
    }
  }, [user]);

  const formatIngestError = (err, fallback) => {
    const status = err.response?.status;
    const msg = err.response?.data?.error || err.message || fallback;
    if (status === 429 || status === 503 || msg.includes('503') || msg.includes('429')) {
      return 'Gemini AI is temporarily busy (429/503). Please wait a moment and try again.';
    }
    return msg;
  };

  const handleTimetableFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 5) {
      setTtError('Maximum 5 files allowed per upload. Only the first 5 were selected.');
      setTtFiles(selected.slice(0, 5));
    } else {
      setTtError('');
      setTtFiles(selected);
    }
  };

  const handleTimetableUpload = async (e) => {
    e.preventDefault();
    if (ttFiles.length === 0) {
      setTtError('Please select at least 1 timetable image or PDF.');
      return;
    }

    setTtLoading(true);
    setTtError('');
    setTtSuccess('');
    setTtStaged(null);

    try {
      const formData = new FormData();
      ttFiles.forEach((f) => formData.append('files', f));
      if (department) formData.append('department', department);
      if (semester) formData.append('semester', semester);
      if (section) formData.append('section', section);
      if (filterHint) formData.append('filterHint', filterHint);

      const res = await api.post('/ingest/timetable', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setTtStaged({
        pendingActionId: res.data.pendingActionId,
        payload: res.data.payload,
      });
      window.dispatchEvent(new Event('pending:updated'));
    } catch (err) {
      setTtError(formatIngestError(err, 'Failed to extract timetable.'));
    } finally {
      setTtLoading(false);
    }
  };

  const handleTimetableConfirmed = (data) => {
    setTtSuccess(
      `Saved ${data?.records?.subjects?.length || 0} subject(s) and ${
        data?.records?.timetableSlots?.length || 0
      } timetable slot(s) to your account.`
    );
    setTtStaged(null);
    setTtFiles([]);
  };

  const handleTimetableRejected = () => {
    setTtStaged(null);
    setTtFiles([]);
  };

  const handleHolidayFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 5) {
      setHolError('Maximum 5 files allowed per upload. Only the first 5 were selected.');
      setHolFiles(selected.slice(0, 5));
    } else {
      setHolError('');
      setHolFiles(selected);
    }
  };

  const handleHolidayUpload = async (e) => {
    e.preventDefault();
    if (holFiles.length === 0) {
      setHolError('Please select at least 1 holiday calendar image or PDF.');
      return;
    }

    setHolLoading(true);
    setHolError('');
    setHolSuccess('');
    setHolStaged(null);

    try {
      const formData = new FormData();
      holFiles.forEach((f) => formData.append('files', f));

      const res = await api.post('/ingest/holidays', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setHolStaged({
        pendingActionId: res.data.pendingActionId,
        payload: res.data.payload,
      });
      window.dispatchEvent(new Event('pending:updated'));
    } catch (err) {
      setHolError(formatIngestError(err, 'Failed to extract holidays.'));
    } finally {
      setHolLoading(false);
    }
  };

  const handleHolidaysConfirmed = (data) => {
    setHolSuccess(
      `Saved ${data?.records?.holidays?.length || 0} official holiday(s) to your calendar.`
    );
    setHolStaged(null);
    setHolFiles([]);
  };

  const handleHolidaysRejected = () => {
    setHolStaged(null);
    setHolFiles([]);
  };

  // --- UI ---
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          AI Schedule &amp; Calendar Import
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-1">
          Upload images or PDFs for Gemini extraction, then edit inline before saving
        </p>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-[#121418] border border-[#1F242D]">
        <button
          type="button"
          onClick={() => setActiveTab('timetable')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            activeTab === 'timetable'
              ? 'bg-[#1E6BFF] text-white'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Timetable Import
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('holidays')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            activeTab === 'holidays'
              ? 'bg-[#1E6BFF] text-white'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Holiday Calendar Import
        </button>
      </div>

      {/* TIMETABLE TAB */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <form
            onSubmit={handleTimetableUpload}
            className="bg-[#121418] border border-[#1F242D] rounded-2xl p-6 space-y-5"
          >
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#9CA3AF]">
                Timetable Files (Up to 5 images or PDFs)
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#1F242D] hover:border-[#1E6BFF]/50 rounded-2xl p-6 bg-[#0B0C10] cursor-pointer transition">
                <Upload className="w-6 h-6 text-[#1E6BFF] mb-2" />
                <span className="text-sm font-medium text-white">
                  {ttFiles.length > 0
                    ? `${ttFiles.length} file(s) selected`
                    : 'Click to select timetable images or PDFs'}
                </span>
                <span className="text-xs text-[#9CA3AF] mt-1">
                  PNG, JPG, WEBP, or PDF (max 5 files)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  onChange={handleTimetableFileChange}
                  className="hidden"
                />
              </label>
              {ttFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {ttFiles.map((f, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#0B0C10] border border-[#1F242D] text-[#9CA3AF]"
                    >
                      {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Department (Optional)
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Semester (Optional)
                </label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="5"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Section (Optional)
                </label>
                <input
                  type="text"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder="A"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Filter Hint (Optional)
              </label>
              <input
                type="text"
                value={filterHint}
                onChange={(e) => setFilterHint(e.target.value)}
                placeholder="e.g., Lab Group A1: extract only top lab in stacked cells"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-sm text-white placeholder-[#9CA3AF]/50 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>

            {ttError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ttError}</span>
              </div>
            )}

            {ttSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium">{ttSuccess}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                  >
                    Dashboard <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    to="/today"
                    className="inline-flex items-center gap-1 font-semibold text-[#1E6BFF] hover:underline"
                  >
                    Today <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={ttLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E6BFF] hover:bg-[#1456d6] text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {ttLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting with Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Extract Timetable
                </>
              )}
            </button>
          </form>

          {ttStaged && (
            <IngestEditor
              pendingActionId={ttStaged.pendingActionId}
              initialPayload={ttStaged.payload}
              onConfirmed={handleTimetableConfirmed}
              onRejected={handleTimetableRejected}
            />
          )}
        </div>
      )}

      {/* HOLIDAYS TAB */}
      {activeTab === 'holidays' && (
        <div className="space-y-6">
          <form
            onSubmit={handleHolidayUpload}
            className="bg-[#121418] border border-[#1F242D] rounded-2xl p-6 space-y-5"
          >
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#9CA3AF]">
                Holiday Calendar Files (Up to 5 images or PDFs)
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#1F242D] hover:border-[#1E6BFF]/50 rounded-2xl p-6 bg-[#0B0C10] cursor-pointer transition">
                <Upload className="w-6 h-6 text-[#1E6BFF] mb-2" />
                <span className="text-sm font-medium text-white">
                  {holFiles.length > 0
                    ? `${holFiles.length} file(s) selected`
                    : 'Click to select holiday calendar images or PDFs'}
                </span>
                <span className="text-xs text-[#9CA3AF] mt-1">
                  PNG, JPG, WEBP, or PDF (max 5 files)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  onChange={handleHolidayFileChange}
                  className="hidden"
                />
              </label>
              {holFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {holFiles.map((f, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#0B0C10] border border-[#1F242D] text-[#9CA3AF]"
                    >
                      {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {holError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{holError}</span>
              </div>
            )}

            {holSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium">{holSuccess}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
                  >
                    Dashboard <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    to="/today"
                    className="inline-flex items-center gap-1 font-semibold text-[#1E6BFF] hover:underline"
                  >
                    Today <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={holLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E6BFF] hover:bg-[#1456d6] text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {holLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting Holidays...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Extract Holidays
                </>
              )}
            </button>
          </form>

          {holStaged && (
            <IngestEditor
              pendingActionId={holStaged.pendingActionId}
              initialPayload={holStaged.payload}
              onConfirmed={handleHolidaysConfirmed}
              onRejected={handleHolidaysRejected}
            />
          )}
        </div>
      )}
    </div>
  );
}
