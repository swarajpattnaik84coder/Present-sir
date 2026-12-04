import { useEffect, useState, useCallback } from 'react';
import {
  Calendar,
  MapPin,
  Check,
  X,
  Ban,
  PartyPopper,
  AlertTriangle,
  Coffee,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../api/axios.js';

const getTodayLocalISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const shiftDateISO = (dateStr, deltaDays) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
};

export default function Today() {
  const [selectedDate, setSelectedDate] = useState(getTodayLocalISO);
  const [schedule, setSchedule] = useState({
    date: getTodayLocalISO(),
    isHoliday: false,
    holidayName: null,
    classes: [],
  });
  const [loading, setLoading] = useState(true);
  const [markingSlotId, setMarkingSlotId] = useState(null);
  const [error, setError] = useState('');

  const fetchTodaySchedule = useCallback(async (dateStr) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/attendance/today?date=${dateStr}`);
      setSchedule(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodaySchedule(selectedDate);
  }, [selectedDate, fetchTodaySchedule]);

  const handleMark = async (cls, status) => {
    if (!cls.subject?._id) return;

    setMarkingSlotId(cls.slotId);
    setError('');
    try {
      await api.post('/attendance/mark', {
        subjectId: cls.subject._id,
        date: schedule.date,
        slotId: cls.slotId,
        status,
      });

      setSchedule((prev) => ({
        ...prev,
        classes: prev.classes.map((item) =>
          item.slotId === cls.slotId ? { ...item, status } : item
        ),
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark attendance.');
    } finally {
      setMarkingSlotId(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header + Date Selector Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Today&apos;s Schedule
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1">
            One-tap class marking synced with your timetable
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#121418] border border-[#1F242D] rounded-xl p-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSelectedDate((prev) => shiftDateISO(prev, -1))}
            className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/[0.05] transition"
            title="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(getTodayLocalISO())}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              selectedDate === getTodayLocalISO()
                ? 'bg-[#1E6BFF]/15 text-[#1E6BFF] border border-[#1E6BFF]/30'
                : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            Today
          </button>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0B0C10] border border-[#1F242D]">
            <Calendar className="w-3.5 h-3.5 text-[#1E6BFF]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="tabular-nums bg-transparent text-xs font-medium text-white focus:outline-none [color-scheme:dark]"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedDate((prev) => shiftDateISO(prev, 1))}
            className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/[0.05] transition"
            title="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E] text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl bg-[#121418] border border-[#1F242D] animate-pulse"
            />
          ))}
        </div>
      ) : schedule.isHoliday ? (
        /* Polished Centered Holiday Banner Card */
        <div className="max-w-lg mx-auto bg-[#121418] border border-[#EAB308]/35 rounded-2xl p-10 text-center space-y-4 shadow-xl">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#EAB308]/15 border border-[#EAB308]/30 text-[#EAB308]">
            <PartyPopper className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/30">
              Official Holiday
            </span>
            <h2 className="text-xl font-bold text-white pt-1">
              {schedule.holidayName || 'No classes scheduled today'}
            </h2>
          </div>
          <p className="tabular-nums text-xs text-[#9CA3AF]">
            {schedule.date} &bull; Excluded from attendance calculations
          </p>
        </div>
      ) : schedule.classes.length === 0 ? (
        /* Empty Day */
        <div className="max-w-lg mx-auto bg-[#121418] border border-[#1F242D] rounded-2xl p-10 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/[0.04] border border-[#1F242D] text-[#9CA3AF]">
            <Coffee className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">No Classes Scheduled</h2>
          <p className="tabular-nums text-xs text-[#9CA3AF]">
            No timetable slots found for {schedule.date}. Use Prev / Next to check another day.
          </p>
        </div>
      ) : (
        /* Timeline-Style Class Cards */
        <div className="space-y-3.5">
          {schedule.classes.map((cls) => {
            const isMarking = markingSlotId === cls.slotId;

            return (
              <div
                key={cls.slotId}
                className="bg-[#121418] border border-[#1F242D] hover:border-[#2E3646] transition-all rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                {/* Left: Time Badge + Center: Subject & Room */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <div className="tabular-nums shrink-0 px-3.5 py-2.5 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-center sm:min-w-[116px]">
                    <p className="text-xs font-bold text-white">{cls.startTime}</p>
                    {cls.endTime && (
                      <p className="text-[11px] text-[#9CA3AF] mt-0.5">{cls.endTime}</p>
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {cls.subject?.code && (
                        <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-[#0B0C10] border border-[#1F242D] text-[#1E6BFF]">
                          {cls.subject.code}
                        </span>
                      )}
                      {cls.weight > 1 && (
                        <span className="tabular-nums text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/30">
                          Lab ({cls.weight}x)
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white truncate">
                      {cls.subject?.name || 'Unnamed Subject'}
                    </h3>

                    {cls.room && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                        <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                        {cls.room}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Segmented Pill Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {isMarking && (
                    <Loader2 className="w-4 h-4 text-[#1E6BFF] animate-spin mr-1" />
                  )}

                  <div className="inline-flex p-1 rounded-xl bg-[#0B0C10] border border-[#1F242D] gap-1">
                    <button
                      type="button"
                      disabled={isMarking}
                      onClick={() => handleMark(cls, 'PRESENT')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        cls.status === 'PRESENT'
                          ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 shadow-sm'
                          : 'text-[#9CA3AF] hover:text-white border border-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Present
                    </button>

                    <button
                      type="button"
                      disabled={isMarking}
                      onClick={() => handleMark(cls, 'ABSENT')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        cls.status === 'ABSENT'
                          ? 'bg-[#F43F5E]/20 text-[#F43F5E] border border-[#F43F5E]/40 shadow-sm'
                          : 'text-[#9CA3AF] hover:text-white border border-transparent'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Absent
                    </button>

                    <button
                      type="button"
                      disabled={isMarking}
                      onClick={() => handleMark(cls, 'CANCELLED')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        cls.status === 'CANCELLED'
                          ? 'bg-[#EAB308]/20 text-[#EAB308] border border-[#EAB308]/40 shadow-sm'
                          : 'text-[#9CA3AF] hover:text-white border border-transparent'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Cancelled
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
