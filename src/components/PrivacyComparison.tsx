import { useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';

type ComparisonView = 'both' | 'legacy' | 'hybrid';

interface ComparisonRow {
  dimension: string;
  legacyTitle: string;
  legacyDetail: string;
  hybridTitle: string;
  hybridDetail: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    dimension: 'Privacy & Consent',
    legacyTitle: 'Stores 60 Student Face Datasets',
    legacyDetail:
      'Requires collecting, labeling, and retaining biometric facial photos for all 60 students—creating consent friction and institutional data risk.',
    hybridTitle: 'Zero Raw Photo Storage',
    hybridDetail:
      'Edge-CV discards every camera frame in volatile RAM and emits only anonymized posture/occupancy vectors—no facial embeddings are ever stored.',
  },
  {
    dimension: 'Lighting & Angle Errors',
    legacyTitle: '18–30% Back-Row Dropouts',
    legacyDetail:
      'Window glare, dim rear corners, and oblique head angles routinely break facial recognition in 60-seat college lecture halls.',
    hybridTitle: 'Lighting-Resilient Hybrid Match',
    hybridDetail:
      'Rotating Smart QR handles student identity regardless of lighting, while rare low-light edge cases are flagged for 1-click faculty review.',
  },
  {
    dimension: 'Misidentification Risk',
    legacyTitle: 'Frequent False Positives',
    legacyDetail:
      'Glasses, hairstyles, masks, or look-alike students across 60 individuals cause silent misattribution in official attendance registers.',
    hybridTitle: 'Cryptographic Token + Override',
    hybridDetail:
      'Separating attendance identity from classroom engagement eliminates biometric look-alike errors while keeping faculty in final control.',
  },
  {
    dimension: 'Student Comfort',
    legacyTitle: 'Surveillance Anxiety',
    legacyDetail:
      'Constant identity-tracking cameras make students feel policed, reducing natural questions, collaboration, and classroom trust.',
    hybridTitle: 'Transparent & Respectful',
    hybridDetail:
      'Students verify attendance cleanly via Smart QR while faculty receive aggregate room engagement insights without tracking individuals.',
  },
];

export function PrivacyComparison() {
  const [viewMode, setViewMode] = useState<ComparisonView>('both');

  return (
    <section
      aria-label="Why This Solves the 60-Student CV Problem"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Header + Compact Comparison Toggle */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            Why This Solves the 60-Student CV Problem
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Decoupling attendance verification from anonymized engagement analytics
          </p>
        </div>

        {/* Interactive Comparison Toggle */}
        <div
          role="tablist"
          aria-label="Comparison view selector"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0"
        >
          {(
            [
              { key: 'both', label: 'Compare Both' },
              { key: 'legacy', label: 'Legacy Camera' },
              { key: 'hybrid', label: 'Privacy-First' },
            ] as { key: ComparisonView; label: string }[]
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={viewMode === opt.key}
              onClick={() => setViewMode(opt.key)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                viewMode === opt.key
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Rows */}
      <div className="divide-y divide-slate-100">
        {COMPARISON_ROWS.map((row) => (
          <div key={row.dimension} className="p-5">
            <div className="text-xs font-bold text-slate-900 tracking-tight mb-3">
              {row.dimension}
            </div>

            <div
              className={`grid gap-3.5 ${
                viewMode === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(viewMode === 'both' || viewMode === 'legacy') && (
                <div className="p-3.5 rounded-lg bg-rose-50/50 border border-rose-200/70">
                  <div className="flex items-start gap-2">
                    <XCircle
                      className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-[11px] font-medium text-rose-800">
                        Legacy Face-Trained Camera
                      </div>
                      <div className="text-xs font-semibold text-slate-900 mt-0.5">
                        {row.legacyTitle}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {row.legacyDetail}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {(viewMode === 'both' || viewMode === 'hybrid') && (
                <div className="p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-200/80">
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-[11px] font-medium text-emerald-800">
                        ClassVision Privacy-First Hybrid
                      </div>
                      <div className="text-xs font-semibold text-slate-900 mt-0.5">
                        {row.hybridTitle}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {row.hybridDetail}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Principle Summary */}
      <div className="px-5 py-3.5 bg-slate-900 text-slate-200 flex items-center gap-2.5 text-xs">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-white">Architecture Principle:</strong> Identity is verified via Smart QR; Edge-CV measures room attention without knowing who sits in which seat.
        </span>
      </div>
    </section>
  );
}
