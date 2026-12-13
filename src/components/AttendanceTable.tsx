import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  Maximize2,
  Minimize2,
  ScanLine,
  Search,
  X,
} from 'lucide-react';
import { STUDENTS, formatReadableDate } from '../data/students';
import {
  AttendanceStatus,
  DayAttendanceSheet,
  FilterStatus,
} from '../types/attendance';

interface AttendanceTableProps {
  sheet: DayAttendanceSheet;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: FilterStatus;
  onStatusFilterChange: (f: FilterStatus) => void;
  counts: {
    all: number;
    present: number;
    absent: number;
    late: number;
    needsReview: number;
  };
  isScanning: boolean;
  onSimulateScan: () => void;
  onExportCsv: () => void;
  onStatusChange: (rollNo: string, newStatus: AttendanceStatus) => void;
  onVerifyFlag: (rollNo: string) => void;
}

const STATUS_SELECT_STYLES: Record<AttendanceStatus, string> = {
  Present: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-300',
  Absent: 'bg-rose-50 text-rose-900 border-rose-200 hover:border-rose-300',
  Late: 'bg-amber-50 text-amber-900 border-amber-200 hover:border-amber-300',
};

export function AttendanceTable({
  sheet,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  counts,
  isScanning,
  onSimulateScan,
  onExportCsv,
  onStatusChange,
  onVerifyFlag,
}: AttendanceTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formattedDate = useMemo(() => formatReadableDate(sheet.date), [sheet.date]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return STUDENTS.filter((student) => {
      const rec = sheet.records[student.rollNo];
      if (!rec) return false;

      if (statusFilter === 'Needs Review' && !rec.needsReview) return false;
      if (statusFilter !== 'All' && statusFilter !== 'Needs Review' && rec.status !== statusFilter) {
        return false;
      }

      if (query) {
        const matchName = student.name.toLowerCase().includes(query);
        const matchRoll = student.rollNo.toLowerCase().includes(query);
        return matchName || matchRoll;
      }

      return true;
    });
  }, [sheet.records, searchQuery, statusFilter]);

  const filterTabs: { key: FilterStatus; label: string; count: number }[] = [
    { key: 'All', label: 'All', count: counts.all },
    { key: 'Present', label: 'Present', count: counts.present },
    { key: 'Absent', label: 'Absent', count: counts.absent },
    { key: 'Late', label: 'Late', count: counts.late },
    { key: 'Needs Review', label: 'Needs Review', count: counts.needsReview },
  ];

  return (
    <section
      aria-label="Daily Attendance Register"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Table Top Header + Primary Quick Actions */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
              Daily Attendance Register
            </h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {formattedDate}
              {sheet.lastScannedAt ? ` · Last scan ${sheet.lastScannedAt}` : ''}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any student&apos;s status to apply a faculty manual override. All changes persist automatically per date.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSimulateScan}
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            <ScanLine className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{isScanning ? 'Scanning Class...' : 'Simulate Live Class Scan'}</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Download className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span>Export Today&apos;s CSV</span>
          </button>
        </div>
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full xl:w-80 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by student name or roll no. (e.g. 26CS014)"
            aria-label="Search by student name or roll number"
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Segmented Filter Controls + Expand Toggle */}
        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5">
          <div
            role="tablist"
            aria-label="Filter students by attendance status"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            {filterTabs.map((tab) => {
              const isActive = statusFilter === tab.key;
              const isAlertTab = tab.key === 'Needs Review' && tab.count > 0;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onStatusFilterChange(tab.key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : isAlertTab
                      ? 'text-amber-900 hover:bg-amber-100/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1.5 font-mono tabular-nums ${
                      isActive
                        ? 'text-slate-900'
                        : isAlertTab
                        ? 'text-amber-700 font-semibold'
                        : 'text-slate-500'
                    }`}
                  >
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title={isExpanded ? 'Switch to compact scrollable view' : 'Expand all rows'}
          >
            {isExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Compact</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Expand All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div
        className={`overflow-x-auto ${
          isExpanded ? '' : 'max-h-[540px] overflow-y-auto'
        }`}
      >
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
            <tr className="text-[11px] font-semibold text-slate-500 tracking-wide">
              <th scope="col" className="py-3 pl-5 pr-3 w-[112px]">
                Roll No.
              </th>
              <th scope="col" className="py-3 px-3 min-w-[180px]">
                Student Name
              </th>
              <th scope="col" className="py-3 px-3 w-[118px]">
                Date
              </th>
              <th scope="col" className="py-3 px-3 w-[115px]">
                Check-In Time
              </th>
              <th scope="col" className="py-3 px-3 min-w-[165px]">
                Verification Method
              </th>
              <th scope="col" className="py-3 px-3 min-w-[215px]">
                Confidence / Accuracy Flag
              </th>
              <th scope="col" className="py-3 pl-3 pr-5 w-[150px] text-right">
                Daily Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[13px]">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 px-6 text-center">
                  <p className="text-sm font-semibold text-slate-900">
                    No student records match your current filter
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {statusFilter === 'Needs Review'
                      ? 'All low-light and oblique-angle edge cases have been reviewed for this date.'
                      : 'Try clearing your search query or switching back to All (60).'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      onStatusFilterChange('All');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredRows.map((student) => {
                const rec = sheet.records[student.rollNo];
                if (!rec) return null;

                return (
                  <tr
                    key={student.rollNo}
                    className={`transition-colors ${
                      rec.needsReview
                        ? 'bg-amber-50/50 hover:bg-amber-50/80'
                        : 'hover:bg-slate-50/90'
                    }`}
                  >
                    {/* Roll No */}
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {student.rollNo}
                    </td>

                    {/* Student Name */}
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {student.name}
                    </td>

                    {/* Date */}
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formattedDate}
                    </td>

                    {/* Check-In Time */}
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {rec.checkInTime}
                    </td>

                    {/* Verification Method */}
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      <span
                        className={
                          rec.verificationMethod === 'Manual Override'
                            ? 'font-medium text-slate-900'
                            : rec.verificationMethod === 'Not Recorded'
                            ? 'text-slate-400'
                            : 'text-slate-700'
                        }
                      >
                        {rec.verificationMethod}
                      </span>
                    </td>

                    {/* Confidence / Accuracy Flag */}
                    <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                      {rec.needsReview ? (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                            <AlertTriangle
                              className="w-3.5 h-3.5 text-amber-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{rec.confidenceLabel}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onVerifyFlag(student.rollNo)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                            title={`Confirm ${student.name} (${student.rollNo}) as Present`}
                          >
                            <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                            Verify
                          </button>
                        </div>
                      ) : rec.confidenceLabel === 'N/A' ? (
                        <span className="text-slate-400 font-mono">N/A</span>
                      ) : rec.confidenceLabel === 'Verified (Manual)' ? (
                        <span className="text-slate-700 font-medium">Verified (Manual)</span>
                      ) : (
                        <span className="text-emerald-800 font-mono tabular-nums">
                          {rec.confidenceLabel}
                        </span>
                      )}
                    </td>

                    {/* Daily Status Selector */}
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="relative inline-block">
                        <select
                          aria-label={`Attendance status for ${student.name}`}
                          value={rec.status}
                          onChange={(e) =>
                            onStatusChange(student.rollNo, e.target.value as AttendanceStatus)
                          }
                          className={`appearance-none pl-3 pr-7 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900/15 ${
                            STATUS_SELECT_STYLES[rec.status]
                          }`}
                        >
                          <option value="Present">Present</option>
                          <option value="Late">Late</option>
                          <option value="Absent">Absent</option>
                        </select>
                        <ChevronDown
                          className="w-3.5 h-3.5 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-65"
                          aria-hidden="true"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Clean Table Footer Summary */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-slate-800">{filteredRows.length}</strong> of{' '}
          <strong className="font-semibold text-slate-800">{STUDENTS.length}</strong> students
        </span>
        <span className="tabular-nums">
          Attendance persisted locally for <strong className="font-mono text-slate-700">{sheet.date}</strong>
        </span>
      </div>
    </section>
  );
}
