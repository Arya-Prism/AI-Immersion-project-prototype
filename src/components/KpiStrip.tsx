import { AlertTriangle } from 'lucide-react';
import { formatReadableDate, getTodayISO } from '../data/students';

interface KpiStripProps {
  selectedDate: string;
  total: number;
  present: number;
  late: number;
  absent: number;
  needsReview: number;
  engagementScore: number;
  presentRate: number;
  attentiveCount: number;
  attendedCount: number;
  onReviewAlertsClick: () => void;
}

export function KpiStrip({
  selectedDate,
  total,
  present,
  late,
  absent,
  needsReview,
  engagementScore,
  presentRate,
  attentiveCount,
  attendedCount,
  onReviewAlertsClick,
}: KpiStripProps) {
  const isToday = selectedDate === getTodayISO();
  const presentTitle = isToday ? 'Present Today' : `Present · ${formatReadableDate(selectedDate)}`;

  return (
    <section aria-label="Daily Attendance and Engagement Summary">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Class Strength */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="text-xs font-medium text-slate-500">Total Class Strength</div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
              {total}
            </span>
            <span className="text-sm font-medium text-slate-600">Students</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Roll 26CS001 – 26CS060</span>
            <span className="font-mono tabular-nums text-slate-600">6 × 10 Grid</span>
          </div>
        </div>

        {/* Card 2: Present Today */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 truncate">{presentTitle}</span>
            <span className="text-xs font-semibold font-mono tabular-nums text-emerald-700">
              {presentRate}%
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
              {present}
            </span>
            <span className="text-base font-medium text-slate-400 font-mono tabular-nums">
              / {total}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, presentRate))}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {present + late} total in room ({late} late arrivals)
            </p>
          </div>
        </div>

        {/* Card 3: Absent / Late */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="text-xs font-medium text-slate-500">Absent / Late</div>
          <div className="mt-2.5 flex items-baseline gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-rose-700 font-mono tabular-nums">
                {absent}
              </span>
              <span className="text-xs font-medium text-slate-600">Absent</span>
            </div>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-amber-700 font-mono tabular-nums">
                {late}
              </span>
              <span className="text-xs font-medium text-slate-600">Late</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            {needsReview > 0 ? (
              <button
                type="button"
                onClick={onReviewAlertsClick}
                className="inline-flex items-center gap-1.5 text-amber-800 font-semibold hover:text-amber-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>{needsReview} low-light alert{needsReview > 1 ? 's' : ''} — Review</span>
              </button>
            ) : (
              <span className="text-emerald-700 font-medium">All edge-case alerts verified</span>
            )}
          </div>
        </div>

        {/* Card 4: Classroom Engagement Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Classroom Engagement Score</span>
            <span className="text-xs font-medium text-slate-500 font-mono tabular-nums">
              {attentiveCount}/{attendedCount} seats
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
              {engagementScore}%
            </span>
            <span className="text-sm font-semibold text-emerald-700">Attentive</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
            Anonymized zone posture metric · No facial IDs
          </div>
        </div>
      </div>
    </section>
  );
}
