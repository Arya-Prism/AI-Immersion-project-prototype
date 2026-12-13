import { useCallback, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AttendanceTable } from './components/AttendanceTable';
import { ClassroomGrid } from './components/ClassroomGrid';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { PrivacyComparison } from './components/PrivacyComparison';
import { ScanBanner } from './components/ScanBanner';
import {
  exportDaySheetToCSV,
  formatReadableDate,
  formatShortChipDate,
} from './data/students';
import { useAttendanceStore } from './hooks/useAttendanceStore';
import { AttendanceStatus, FilterStatus, WorkspaceTab } from './types/attendance';

export default function App() {
  const {
    selectedDate,
    selectDate,
    currentSheet,
    metrics,
    past7DaysSummary,
    scanState,
    updateStudentStatus,
    resolveReviewFlag,
    toggleSeatEngagement,
    triggerLiveClassScan,
    dismissScanResult,
  } = useAttendanceStore();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const tableSectionRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const handleJumpToNeedsReview = useCallback(() => {
    if (activeTab === 'edge-cv') {
      setActiveTab('all');
    }
    setSearchQuery('');
    setStatusFilter('Needs Review');
    window.setTimeout(() => {
      tableSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, [activeTab]);

  const handleExportCsv = useCallback(() => {
    exportDaySheetToCSV(currentSheet);
    showToast(`Exported attendance CSV for ${formatReadableDate(currentSheet.date)}`);
  }, [currentSheet, showToast]);

  const handleStatusChange = useCallback(
    (rollNo: string, newStatus: AttendanceStatus) => {
      updateStudentStatus(rollNo, newStatus);
      showToast(`${rollNo} marked ${newStatus} (Manual Override saved)`);
    },
    [updateStudentStatus, showToast]
  );

  const handleVerifyFlag = useCallback(
    (rollNo: string) => {
      resolveReviewFlag(rollNo, 'Present');
      showToast(`${rollNo} verified as Present — Low-light alert cleared`);
    },
    [resolveReviewFlag, showToast]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Header */}
      <Header selectedDate={selectedDate} onSelectDate={selectDate} />

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Past 7 Days Quick Date Toggles + Workspace View Switcher */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Past 7 Days Quick Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
            <span className="text-xs font-medium text-slate-500 mr-1.5 whitespace-nowrap shrink-0">
              Past 7 Days:
            </span>
            {past7DaysSummary.map(({ dateIso, presentCount, total }) => {
              const { weekday, dayNum, isToday } = formatShortChipDate(dateIso);
              const isSelected = dateIso === selectedDate;
              return (
                <button
                  key={dateIso}
                  type="button"
                  onClick={() => selectDate(dateIso)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded-lg border text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold">
                      {isToday ? 'Today' : `${weekday} ${dayNum}`}
                    </span>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isSelected ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      {presentCount}/{total}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused View Mode Switcher */}
          <div
            role="tablist"
            aria-label="Dashboard view mode"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start xl:self-auto shrink-0"
          >
            {(
              [
                { key: 'all', label: 'Complete Dashboard' },
                { key: 'attendance', label: 'Attendance Table' },
                { key: 'edge-cv', label: 'Edge-CV & Privacy' },
              ] as { key: WorkspaceTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  activeTab === tab.key
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Top KPI Summary Strip (4 Cards) */}
        <KpiStrip
          selectedDate={selectedDate}
          total={metrics.total}
          present={metrics.present}
          late={metrics.late}
          absent={metrics.absent}
          needsReview={metrics.needsReview}
          engagementScore={metrics.engagementScore}
          presentRate={metrics.presentRate}
          attentiveCount={metrics.attentive}
          attendedCount={metrics.attended}
          onReviewAlertsClick={handleJumpToNeedsReview}
        />

        {/* Animated Live Class Scan Progress / Summary Banner */}
        <ScanBanner
          scanState={scanState}
          onInspectFlagged={handleJumpToNeedsReview}
          onDismiss={dismissScanResult}
        />

        {/* Primary Feature: Every-Day Attendance Table (60 Students) */}
        {(activeTab === 'all' || activeTab === 'attendance') && (
          <div ref={tableSectionRef} className="scroll-mt-20">
            <AttendanceTable
              sheet={currentSheet}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              counts={{
                all: metrics.total,
                present: metrics.present,
                absent: metrics.absent,
                late: metrics.late,
                needsReview: metrics.needsReview,
              }}
              isScanning={scanState.isScanning}
              onSimulateScan={triggerLiveClassScan}
              onExportCsv={handleExportCsv}
              onStatusChange={handleStatusChange}
              onVerifyFlag={handleVerifyFlag}
            />
          </div>
        )}

        {/* Side-by-Side Simulated Edge-CV Classroom Grid & Privacy Comparison Panel */}
        {(activeTab === 'all' || activeTab === 'edge-cv') && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7">
              <ClassroomGrid
                sheet={currentSheet}
                isScanning={scanState.isScanning}
                activeScanRow={scanState.activeRow}
                onToggleSeatEngagement={toggleSeatEngagement}
                onJumpToNeedsReview={handleJumpToNeedsReview}
              />
            </div>

            <div className="xl:col-span-5">
              <PrivacyComparison />
            </div>
          </div>
        )}
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>ClassVision Privacy-First Analytics · Department of Computer Science &amp; Engineering</span>
          <span>Local Browser Storage · Zero Facial Image Retention</span>
        </div>
      </footer>

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg border border-slate-800 flex items-center gap-2 text-xs font-medium max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
