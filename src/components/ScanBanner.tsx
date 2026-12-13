import { AlertTriangle, CheckCircle2, Radio, ShieldCheck, X } from 'lucide-react';
import { ROW_LABELS } from '../data/students';
import { ScanState } from '../hooks/useAttendanceStore';

interface ScanBannerProps {
  scanState: ScanState;
  onInspectFlagged: () => void;
  onDismiss: () => void;
}

export function ScanBanner({ scanState, onInspectFlagged, onDismiss }: ScanBannerProps) {
  if (!scanState.isScanning && !scanState.lastScanResult) {
    return null;
  }

  if (scanState.isScanning) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-semibold tracking-tight text-white">
                  Live Privacy-Safe Class Scan in Progress
                </h2>
                <span className="text-xs font-mono tabular-nums text-emerald-400">
                  {scanState.progress}%
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{scanState.stageLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-300 shrink-0">
            <span>{scanState.scannedSeats} / 60 seats mapped</span>
            <span className="text-emerald-400 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              0 photos stored
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-100"
            style={{ width: `${scanState.progress}%` }}
          />
        </div>

        {/* Row-by-row Edge-CV sweep indicators */}
        <div className="mt-3 grid grid-cols-6 gap-2">
          {ROW_LABELS.map((rowLabel, idx) => {
            const isCompleted = idx < scanState.activeRow;
            const isActive = idx === scanState.activeRow;
            return (
              <div
                key={rowLabel}
                className={`px-2 py-1.5 rounded-md text-center text-[11px] font-mono tabular-nums border transition-colors ${
                  isCompleted
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : isActive
                    ? 'bg-white/10 border-emerald-400 text-white font-semibold'
                    : 'bg-slate-800/70 border-slate-700 text-slate-400'
                }`}
              >
                {rowLabel}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const result = scanState.lastScanResult;
  if (!result) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Live Class Scan Completed at {result.timestamp}
          </p>
          <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
            Auto-populated <span className="font-semibold text-slate-900">{result.presentCount} Present</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span className="font-semibold text-amber-700">{result.lateCount} Late</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span className="font-semibold text-rose-700">{result.absentCount} Absent</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span className="text-amber-800 font-medium">
              {result.flaggedRollNos.length} low-light/angle edge cases flagged ({result.flaggedRollNos.join(', ')})
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onInspectFlagged}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
          Review Flagged ({result.flaggedRollNos.length})
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          aria-label="Dismiss scan summary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
