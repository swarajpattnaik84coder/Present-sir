import { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  AlertTriangle,
  BookOpen,
  Clock,
  Calendar,
} from 'lucide-react';
import api from '../api/axios.js';

const DAY_OPTIONS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function IngestEditor({
  pendingActionId,
  initialPayload,
  onConfirmed,
  onRejected,
}) {
  // --- State & API Logic ---
  const isTimetable =
    Array.isArray(initialPayload?.subjects) ||
    Array.isArray(initialPayload?.timetableSlots);

  const [subjects, setSubjects] = useState(() =>
    (initialPayload?.subjects || []).map((s, idx) => ({
      _uid: `sub-${idx}-${Date.now()}`,
      name: s.name || '',
      code: s.code || '',
      faculty: s.faculty || '',
    }))
  );

  const [timetableSlots, setTimetableSlots] = useState(() =>
    (initialPayload?.timetableSlots || []).map((slot, idx) => ({
      _uid: `slot-${idx}-${Date.now()}`,
      subjectCode: slot.subjectCode || '',
      dayOfWeek: Number(slot.dayOfWeek) >= 1 && Number(slot.dayOfWeek) <= 6 ? Number(slot.dayOfWeek) : 1,
      startTime: slot.startTime || '',
      endTime: slot.endTime || '',
      room: slot.room || '',
    }))
  );

  const [holidays, setHolidays] = useState(() =>
    (initialPayload?.holidays || []).map((h, idx) => ({
      _uid: `hol-${idx}-${Date.now()}`,
      name: h.name || '',
      date: h.date || '',
    }))
  );
  const [semesterStartDate, setSemesterStartDate] = useState(
    initialPayload?.semesterStartDate || ''
  );
  const [semesterEndDate, setSemesterEndDate] = useState(
    initialPayload?.semesterEndDate || ''
  );

  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState('');

  const handleSubjectChange = (uid, field, value) => {
    setSubjects((prev) =>
      prev.map((s) => (s._uid === uid ? { ...s, [field]: value } : s))
    );
  };

  const handleAddSubject = () => {
    setSubjects((prev) => [
      ...prev,
      { _uid: `sub-${Date.now()}-${Math.random()}`, name: '', code: '', faculty: '' },
    ]);
  };

  const handleDeleteSubject = (uid) => {
    const target = subjects.find((s) => s._uid === uid);
    setSubjects((prev) => prev.filter((s) => s._uid !== uid));

    if (target) {
      const targetCode = target.code.trim().toUpperCase();
      const targetName = target.name.trim().toUpperCase();
      setTimetableSlots((prev) =>
        prev.filter((slot) => {
          const slotCode = (slot.subjectCode || '').trim().toUpperCase();
          if (!slotCode) return true;
          return slotCode !== targetCode && slotCode !== targetName;
        })
      );
    }
  };

  const handleSlotChange = (uid, field, value) => {
    setTimetableSlots((prev) =>
      prev.map((slot) =>
        slot._uid === uid
          ? { ...slot, [field]: field === 'dayOfWeek' ? Number(value) : value }
          : slot
      )
    );
  };

  const handleAddSlot = () => {
    const defaultCode = subjects[0]?.code || subjects[0]?.name || '';
    setTimetableSlots((prev) => [
      ...prev,
      {
        _uid: `slot-${Date.now()}-${Math.random()}`,
        subjectCode: defaultCode,
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '10:00',
        room: '',
      },
    ]);
  };

  const handleDeleteSlot = (uid) => {
    setTimetableSlots((prev) => prev.filter((slot) => slot._uid !== uid));
  };

  const slotsByDay = useMemo(() => {
    const grouped = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    timetableSlots.forEach((slot) => {
      const day = Number(slot.dayOfWeek);
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(slot);
    });
    Object.values(grouped).forEach((arr) =>
      arr.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
    );
    return grouped;
  }, [timetableSlots]);

  const handleHolidayChange = (uid, field, value) => {
    setHolidays((prev) =>
      prev.map((h) => (h._uid === uid ? { ...h, [field]: value } : h))
    );
  };

  const handleAddHoliday = () => {
    setHolidays((prev) => [
      ...prev,
      { _uid: `hol-${Date.now()}-${Math.random()}`, name: '', date: '' },
    ]);
  };

  const handleDeleteHoliday = (uid) => {
    setHolidays((prev) => prev.filter((h) => h._uid !== uid));
  };

  const handleConfirm = async () => {
    setConfirming(true);
    setError('');
    try {
      const editedPayload = isTimetable
        ? {
            subjects: subjects.map(({ _uid, ...rest }) => rest),
            timetableSlots: timetableSlots.map(({ _uid, ...rest }) => rest),
          }
        : {
            semesterStartDate: semesterStartDate || '',
            semesterEndDate: semesterEndDate || '',
            holidays: holidays.map(({ _uid, ...rest }) => rest),
          };

      const res = await api.post(`/ingest/confirm/${pendingActionId}`, {
        payload: editedPayload,
      });
      window.dispatchEvent(new Event('pending:updated'));
      if (onConfirmed) onConfirmed(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save curated data.');
    } finally {
      setConfirming(false);
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    setError('');
    try {
      await api.post(`/agents/pending/${pendingActionId}/resolve`, {
        decision: 'REJECT',
      });
      window.dispatchEvent(new Event('pending:updated'));
      if (onRejected) onRejected();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to discard pending action.');
    } finally {
      setRejecting(false);
    }
  };

  // --- UI ---
  return (
    <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D9822B]/50 dark:border-[#EAB308]/40 rounded-2xl overflow-hidden shadow-[4px_4px_0px_#D8CCB2] dark:shadow-2xl">
      {/* Sticky Action Bar */}
      <div className="sticky top-0 z-20 bg-[#FAF4E6]/95 dark:bg-[#152224]/95 backdrop-blur-md border-b border-[#D8CCB2] dark:border-[#24383B] px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-full bg-[#D9822B]/15 dark:bg-[#EAB308]/15 text-[#D9822B] dark:text-[#EAB308] border border-[#D9822B]/30 dark:border-[#EAB308]/30">
            PENDING_APPROVAL
          </span>
          <h2 className="font-display text-lg font-bold text-[#132224] dark:text-[#F3E9D2] mt-1.5">
            {isTimetable ? 'Edit Extracted Timetable' : 'Edit Extracted Holidays'}
          </h2>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8]">
            Modify, add, or remove entries before committing to MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={confirming || rejecting}
            onClick={handleReject}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D93829]/12 dark:bg-[#F43F5E]/15 hover:bg-[#D93829]/20 dark:hover:bg-[#F43F5E]/25 text-[#D93829] dark:text-[#F43F5E] border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-xs font-semibold transition-all disabled:opacity-60"
          >
            {rejecting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <X className="w-3.5 h-3.5" />
            )}
            Reject / Discard
          </button>

          <button
            type="button"
            disabled={confirming || rejecting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-xs font-semibold border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all disabled:opacity-60"
          >
            {confirming ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Confirm &amp; Save
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-xs font-medium flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isTimetable ? (
          <div className="space-y-8">
            {/* SUBJECTS EDITOR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#132224] dark:text-[#F3E9D2] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#FF5733] dark:text-[#FF6542]" />
                  <span>Subjects</span>
                  <span className="tabular-nums text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8]">
                    ({subjects.length})
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={handleAddSubject}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#FF6542] text-xs font-semibold text-[#FF5733] dark:text-[#FF6542] transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Subject
                </button>
              </div>

              {subjects.length === 0 ? (
                <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] p-4 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B]">
                  No subjects listed. Click &ldquo;+ Add Subject&rdquo; to create one.
                </p>
              ) : (
                <div className="space-y-2">
                  {subjects.map((sub) => (
                    <div
                      key={sub._uid}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] items-center"
                    >
                      <input
                        type="text"
                        value={sub.name}
                        onChange={(e) => handleSubjectChange(sub._uid, 'name', e.target.value)}
                        placeholder="Subject Name"
                        className="sm:col-span-5 px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                      />
                      <input
                        type="text"
                        value={sub.code}
                        onChange={(e) => handleSubjectChange(sub._uid, 'code', e.target.value)}
                        placeholder="Code (e.g. CS501)"
                        className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs font-mono text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                      />
                      <input
                        type="text"
                        value={sub.faculty}
                        onChange={(e) => handleSubjectChange(sub._uid, 'faculty', e.target.value)}
                        placeholder="Faculty (optional)"
                        className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                      />
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(sub._uid)}
                          className="p-2 rounded-lg text-[#4E6264] dark:text-[#94ABA8] hover:text-[#D93829] dark:hover:text-[#F43F5E] hover:bg-[#D93829]/10 dark:hover:bg-[#F43F5E]/10 transition"
                          title="Delete subject & its slots"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* TIMETABLE SLOTS EDITOR */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#132224] dark:text-[#F3E9D2] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#FF5733] dark:text-[#FF6542]" />
                  <span>Class Slots</span>
                  <span className="tabular-nums text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8]">
                    ({timetableSlots.length})
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#FF6542] text-xs font-semibold text-[#FF5733] dark:text-[#FF6542] transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Class Slot
                </button>
              </div>

              <div className="space-y-3.5">
                {DAY_OPTIONS.map((dayObj) => {
                  const daySlots = slotsByDay[dayObj.value] || [];
                  if (daySlots.length === 0) return null;

                  return (
                    <div
                      key={dayObj.value}
                      className="bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] rounded-xl overflow-hidden"
                    >
                      <div className="px-4 py-2 bg-[#D8CCB2]/30 dark:bg-white/[0.03] border-b border-[#D8CCB2] dark:border-[#24383B] text-xs font-bold text-[#FF5733] dark:text-[#FF6542] uppercase tracking-wider">
                        {dayObj.label}
                      </div>
                      <div className="divide-y divide-[#D8CCB2] dark:divide-[#24383B]">
                        {daySlots.map((slot) => {
                          const subjectOptions = subjects
                            .map((s) => s.code || s.name)
                            .filter(Boolean);
                          const hasCurrentCode =
                            slot.subjectCode &&
                            subjectOptions.some(
                              (opt) => opt.toUpperCase() === slot.subjectCode.toUpperCase()
                            );

                          return (
                            <div
                              key={slot._uid}
                              className="grid grid-cols-1 lg:grid-cols-12 gap-2 p-2.5 items-center"
                            >
                              <select
                                value={slot.subjectCode}
                                onChange={(e) =>
                                  handleSlotChange(slot._uid, 'subjectCode', e.target.value)
                                }
                                className="lg:col-span-3 px-2.5 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                              >
                                <option value="">Select Subject</option>
                                {!hasCurrentCode && slot.subjectCode && (
                                  <option value={slot.subjectCode}>{slot.subjectCode}</option>
                                )}
                                {subjectOptions.map((code, i) => (
                                  <option key={`${code}-${i}`} value={code}>
                                    {code}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={slot.dayOfWeek}
                                onChange={(e) =>
                                  handleSlotChange(slot._uid, 'dayOfWeek', e.target.value)
                                }
                                className="lg:col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                              >
                                {DAY_OPTIONS.map((d) => (
                                  <option key={d.value} value={d.value}>
                                    {d.label}
                                  </option>
                                ))}
                              </select>

                              <input
                                type="text"
                                value={slot.startTime}
                                onChange={(e) =>
                                  handleSlotChange(slot._uid, 'startTime', e.target.value)
                                }
                                placeholder="Start (09:00)"
                                className="tabular-nums lg:col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs font-mono text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                              />

                              <input
                                type="text"
                                value={slot.endTime}
                                onChange={(e) =>
                                  handleSlotChange(slot._uid, 'endTime', e.target.value)
                                }
                                placeholder="End (10:00)"
                                className="tabular-nums lg:col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs font-mono text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                              />

                              <input
                                type="text"
                                value={slot.room}
                                onChange={(e) =>
                                  handleSlotChange(slot._uid, 'room', e.target.value)
                                }
                                placeholder="Room"
                                className="lg:col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                              />

                              <div className="lg:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSlot(slot._uid)}
                                  className="p-2 rounded-lg text-[#4E6264] dark:text-[#94ABA8] hover:text-[#D93829] dark:hover:text-[#F43F5E] hover:bg-[#D93829]/10 dark:hover:bg-[#F43F5E]/10 transition"
                                  title="Delete slot"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* HOLIDAYS EDITOR */
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B]">
              <div>
                <label className="block text-[11px] font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1">
                  Semester Start Date (optional)
                </label>
                <input
                  type="date"
                  value={semesterStartDate}
                  onChange={(e) => setSemesterStartDate(e.target.value)}
                  className="tabular-nums w-full px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4E6264] dark:text-[#94ABA8] mb-1">
                  Semester End Date (optional)
                </label>
                <input
                  type="date"
                  value={semesterEndDate}
                  onChange={(e) => setSemesterEndDate(e.target.value)}
                  className="tabular-nums w-full px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#132224] dark:text-[#F3E9D2] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D9822B] dark:text-[#EAB308]" />
                <span>Holidays</span>
                <span className="tabular-nums text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8]">
                  ({holidays.length})
                </span>
              </h3>
              <button
                type="button"
                onClick={handleAddHoliday}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#FF6542] text-xs font-semibold text-[#FF5733] dark:text-[#FF6542] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Holiday
              </button>
            </div>

            {holidays.length === 0 ? (
              <p className="text-xs text-[#4E6264] dark:text-[#94ABA8] p-4 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B]">
                No holidays listed. Click &ldquo;+ Add Holiday&rdquo; to add one.
              </p>
            ) : (
              <div className="bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] rounded-xl divide-y divide-[#D8CCB2] dark:divide-[#24383B]">
                {holidays.map((h) => (
                  <div
                    key={h._uid}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-2.5 items-center"
                  >
                    <input
                      type="text"
                      value={h.name}
                      onChange={(e) => handleHolidayChange(h._uid, 'name', e.target.value)}
                      placeholder="Holiday Name"
                      className="sm:col-span-7 px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                    />
                    <input
                      type="date"
                      value={h.date}
                      onChange={(e) => handleHolidayChange(h._uid, 'date', e.target.value)}
                      className="tabular-nums sm:col-span-4 px-3 py-2 rounded-lg bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#132224] dark:text-[#F3E9D2] dark:[color-scheme:dark] focus:outline-none focus:border-[#132224] dark:focus:border-[#FF6542]"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteHoliday(h._uid)}
                        className="p-2 rounded-lg text-[#4E6264] dark:text-[#94ABA8] hover:text-[#D93829] dark:hover:text-[#F43F5E] hover:bg-[#D93829]/10 dark:hover:bg-[#F43F5E]/10 transition"
                        title="Delete holiday"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
