import { Calendar, ShieldCheck } from 'lucide-react';
import { getTodayISO } from '../data/students';

interface HeaderProps {
  selectedDate: string;
  onSelectDate: (dateIso: string) => void;
}

export function Header({ selectedDate, onSelectDate }: HeaderProps) {
  const todayIso = getTodayISO();

  return (
    <header className="bg-white border-b border-slate-200 md:sticky md:top-0 z-30">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        {/* Zone 1: Brand & Class Context */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              ClassVision Privacy-First Analytics
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-500 truncate">
              B.E. Section A — 60 Students <span className="mx-1.5 text-slate-300">|</span> Room 304
            </p>
          </div>
        </div>

        {/* Zone 2 & 3: Date Picker & Privacy Mode Indicator */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
          {/* Date Picker */}
          <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-700 hover:border-slate-300 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-colors cursor-pointer">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="sr-only">Select Attendance Date</span>
            <input
              type="date"
              value={selectedDate}
              max={todayIso}
              onChange={(e) => {
                if (e.target.value) onSelectDate(e.target.value);
              }}
              className="bg-transparent font-mono text-xs sm:text-[13px] font-medium text-slate-900 focus:outline-none cursor-pointer tabular-nums"
              aria-label="Attendance date"
            />
          </label>

          {/* Privacy Mode Badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs font-medium whitespace-nowrap shrink-0"
            title="All Edge-CV processing runs locally on-device in volatile RAM with zero stored student photos."
          >
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>Edge-Only · Zero Raw Photo Storage</span>
          </div>
        </div>
      </div>
    </header>
  );
}
