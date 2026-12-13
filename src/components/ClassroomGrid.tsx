import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  EyeOff,
  Minus,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  VideoOff,
} from 'lucide-react';
import { ROW_LABELS, STUDENTS } from '../data/students';
import { DayAttendanceSheet, StudentProfile } from '../types/attendance';

interface ClassroomGridProps {
  sheet: DayAttendanceSheet;
  isScanning: boolean;
  activeScanRow: number;
  onToggleSeatEngagement: (rollNo: string) => void;
  onJumpToNeedsReview: () => void;
}

export function ClassroomGrid({
  sheet,
  isScanning,
  activeScanRow,
  onToggleSeatEngagement,
  onJumpToNeedsReview,
}: ClassroomGridProps) {
  const [selectedRollNo, setSelectedRollNo] = useState<string>(STUDENTS[0].rollNo);

  // Group 60 students into 6 rows of 10 seats
  const rows = useMemo(() => {
    return ROW_LABELS.map((label, rowIdx) => ({
      label,
      rowIdx,
      seats: STUDENTS.slice(rowIdx * 10, rowIdx * 10 + 10),
    }));
  }, []);

  // Zone-level anonymized metrics
  const zoneStats = useMemo(() => {
    const zones: { name: StudentProfile['zone']; rowsDesc: string }[] = [
      { name: 'Front Zone', rowsDesc: 'Rows A–B' },
      { name: 'Middle Zone', rowsDesc: 'Rows C–D' },
      { name: 'Back Zone', rowsDesc: 'Rows E–F' },
    ];

    return zones.map((z) => {
      const zoneStudents = STUDENTS.filter((s) => s.zone === z.name);
      const recs = zoneStudents.map((s) => sheet.records[s.rollNo]).filter(Boolean);
      const occupied = recs.filter((r) => r.status !== 'Absent');
      const attentive = occupied.filter((r) => r.engagement === 'Attentive').length;
      const avgLux =
        recs.length > 0
          ? Math.round(recs.reduce((acc, r) => acc + r.lightingLux, 0) / recs.length)
          : 0;
      const pct = occupied.length > 0 ? Math.round((attentive / occupied.length) * 100) : 0;

      return {
        ...z,
        occupiedCount: occupied.length,
        attentiveCount: attentive,
        engagementPct: pct,
        avgLux,
      };
    });
  }, [sheet.records]);

  const selectedStudent = useMemo(
    () => STUDENTS.find((s) => s.rollNo === selectedRollNo) ?? STUDENTS[0],
    [selectedRollNo]
  );
  const selectedRecord = sheet.records[selectedStudent.rollNo];

  return (
    <section
      aria-label="Simulated Edge-CV Anonymized Classroom Grid"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            Simulated Edge-CV Classroom View
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            6 rows × 10 seats anonymized zone grid · Posture &amp; occupancy vectors only (zero face images)
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
          <VideoOff className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>Raw Video Discarded on Edge</span>
        </div>
      </div>

      {/* Legend Bar (Color + Icon + Text for Accessibility) */}
      <div className="px-5 py-2.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="w-4 h-4 rounded bg-emerald-100 border border-emerald-300 flex items-center justify-center">
              <UserCheck className="w-2.5 h-2.5 text-emerald-800" aria-hidden="true" />
            </span>
            <span>Attentive</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="w-4 h-4 rounded bg-amber-100 border border-amber-300 flex items-center justify-center">
              <EyeOff className="w-2.5 h-2.5 text-amber-800" aria-hidden="true" />
            </span>
            <span>Distracted</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="w-4 h-4 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
              <Minus className="w-2.5 h-2.5 text-slate-400" aria-hidden="true" />
            </span>
            <span>Empty Seat</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-900 font-medium">
            <span className="w-4 h-4 rounded bg-amber-50 border border-dashed border-amber-500 flex items-center justify-center">
              <AlertTriangle className="w-2.5 h-2.5 text-amber-700" aria-hidden="true" />
            </span>
            <span>Low-Light Alert</span>
          </span>
        </div>

        <span className="text-[11px] text-slate-500 font-mono tabular-nums">
          Click any seat to inspect zone telemetry
        </span>
      </div>

      {/* Room Seating Map */}
      <div className="p-5">
        {/* Front of Room / Smartboard Indicator */}
        <div className="mb-5">
          <div className="max-w-md mx-auto py-2 px-4 rounded-lg bg-slate-900 text-slate-100 text-center">
            <div className="text-[11px] font-semibold tracking-wide">
              Front of Lecture Hall · Room 304 Smartboard
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
              Overhead Edge-CV Sensor (110° FOV · Anonymized Zone Mesh)
            </div>
          </div>
        </div>

        {/* 6 Rows x 10 Seats Grid with Center Aisle */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] space-y-2.5">
            {rows.map(({ label, rowIdx, seats }) => {
              const isRowBeingScanned = isScanning && activeScanRow === rowIdx;
              const leftBlock = seats.slice(0, 5);
              const rightBlock = seats.slice(5, 10);

              const renderSeat = (student: StudentProfile) => {
                const rec = sheet.records[student.rollNo];
                if (!rec) return null;
                const isSelected = student.rollNo === selectedRollNo;

                let tileClass =
                  'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300';
                let icon = <Minus className="w-3.5 h-3.5" aria-hidden="true" />;
                let stateLabel = 'Empty Seat';

                if (rec.needsReview) {
                  tileClass =
                    'bg-amber-50 border-dashed border-amber-500 text-amber-800 hover:bg-amber-100/70';
                  icon = <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />;
                  stateLabel = 'Low-Light Alert';
                } else if (rec.engagement === 'Attentive') {
                  tileClass =
                    'bg-emerald-50/90 border-emerald-200 text-emerald-800 hover:bg-emerald-100/80';
                  icon = <UserCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />;
                  stateLabel = 'Attentive';
                } else if (rec.engagement === 'Distracted') {
                  tileClass =
                    'bg-amber-50/90 border-amber-200 text-amber-800 hover:bg-amber-100/80';
                  icon = <EyeOff className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />;
                  stateLabel = 'Distracted';
                }

                return (
                  <button
                    key={student.rollNo}
                    type="button"
                    onClick={() => setSelectedRollNo(student.rollNo)}
                    title={`Seat ${student.seatLabel} · ${stateLabel} · Anonymized Zone Telemetry`}
                    aria-label={`Seat ${student.seatLabel}, ${stateLabel}`}
                    aria-pressed={isSelected}
                    className={`h-11 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${tileClass} ${
                      isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                  >
                    {icon}
                    <span className="text-[10px] font-mono tabular-nums font-medium leading-none">
                      {student.seatLabel}
                    </span>
                  </button>
                );
              };

              return (
                <div
                  key={label}
                  className={`grid grid-cols-[56px_1fr_18px_1fr] items-center gap-2 rounded-lg px-1.5 py-1 transition-colors ${
                    isRowBeingScanned ? 'bg-emerald-50/80 ring-1 ring-emerald-300' : ''
                  }`}
                >
                  <span className="text-[11px] font-mono font-semibold text-slate-500 tabular-nums">
                    {label}
                  </span>

                  {/* Left 5 seats */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {leftBlock.map(renderSeat)}
                  </div>

                  {/* Center Aisle */}
                  <div
                    className="h-full flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <div className="w-px h-7 bg-slate-200" />
                  </div>

                  {/* Right 5 seats */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {rightBlock.map(renderSeat)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Seat Anonymized Telemetry Inspector */}
        {selectedRecord && (
          <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span className="font-mono font-bold text-slate-900">
                  Seat {selectedStudent.seatLabel}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-600">{selectedStudent.zone}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="font-semibold text-slate-900">
                  {selectedRecord.engagement === 'Empty'
                    ? 'Empty Seat'
                    : selectedRecord.engagement}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-500">
                  Ambient {selectedRecord.lightingLux} lx
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>
                  {selectedRecord.needsReview && selectedRecord.reviewReason
                    ? `Alert: ${selectedRecord.reviewReason} — Verify in attendance table.`
                    : 'Anonymized Edge-CV node: Zero facial identity or photo frames stored for this seat.'}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedRecord.needsReview ? (
                <button
                  type="button"
                  onClick={onJumpToNeedsReview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                  Verify in Register
                </button>
              ) : selectedRecord.status !== 'Absent' ? (
                <button
                  type="button"
                  onClick={() => onToggleSeatEngagement(selectedStudent.rollNo)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                  Toggle Posture State
                </button>
              ) : (
                <span className="text-xs text-slate-400 italic">Seat unoccupied</span>
              )}
            </div>
          </div>
        )}

        {/* Zone Engagement Summary Strip */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {zoneStats.map((z) => (
            <div
              key={z.name}
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-semibold text-slate-800">{z.name}</div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                  {z.rowsDesc} · {z.avgLux} lx avg
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                  {z.engagementPct}%
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {z.attentiveCount}/{z.occupiedCount} attentive
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
