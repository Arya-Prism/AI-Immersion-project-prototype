import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STUDENTS,
  generateSeededDaySheet,
  generateSimulatedScanSheet,
  getPastDaysISO,
  getTodayISO,
} from '../data/students';
import {
  AttendanceStatus,
  DayAttendanceSheet,
  SeatEngagementState,
} from '../types/attendance';

const STORAGE_KEY = 'classvision_attendance_sheets_v1';

type SheetDictionary = Record<string, DayAttendanceSheet>;

function loadInitialSheets(): SheetDictionary {
  const past7Days = getPastDaysISO(7);
  let stored: SheetDictionary = {};

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        stored = parsed as SheetDictionary;
      }
    }
  } catch {
    stored = {};
  }

  let mutated = false;
  past7Days.forEach((dateIso, index) => {
    if (!stored[dateIso]) {
      // Seed today with 2 review flags ready to inspect; earlier days with 0-2 flags
      const includeFlags = index === past7Days.length - 1 || index === past7Days.length - 3;
      stored[dateIso] = generateSeededDaySheet(dateIso, includeFlags);
      mutated = true;
    }
  });

  if (mutated) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Ignore storage quota errors
    }
  }

  return stored;
}

export interface ScanState {
  isScanning: boolean;
  progress: number; // 0..100
  activeRow: number; // 0..5
  stageLabel: string;
  scannedSeats: number;
  lastScanResult: {
    flaggedRollNos: string[];
    presentCount: number;
    lateCount: number;
    absentCount: number;
    timestamp: string;
  } | null;
}

export function useAttendanceStore() {
  const [sheets, setSheets] = useState<SheetDictionary>(() => loadInitialSheets());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayISO());
  const [scanState, setScanState] = useState<ScanState>({
    isScanning: false,
    progress: 0,
    activeRow: 0,
    stageLabel: '',
    scannedSeats: 0,
    lastScanResult: null,
  });

  const scanTimerRef = useRef<number | null>(null);

  // Persist to localStorage whenever sheets update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sheets));
    } catch {
      // Ignore storage quota errors
    }
  }, [sheets]);

  // Clean up scan timer on unmount
  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearInterval(scanTimerRef.current);
      }
    };
  }, []);

  // Ensure any selected date (even arbitrary dates picked in the Date Picker) has a loaded sheet
  const selectDate = useCallback((dateIso: string) => {
    if (!dateIso) return;
    setSelectedDate(dateIso);
    setScanState((prev) => ({ ...prev, lastScanResult: null }));
    setSheets((prev) => {
      if (prev[dateIso]) return prev;
      return {
        ...prev,
        [dateIso]: generateSeededDaySheet(dateIso, true),
      };
    });
  }, []);

  const currentSheet: DayAttendanceSheet = useMemo(() => {
    return sheets[selectedDate] ?? generateSeededDaySheet(selectedDate, true);
  }, [sheets, selectedDate]);

  // Update a student's daily attendance status (Manual Override)
  const updateStudentStatus = useCallback(
    (rollNo: string, newStatus: AttendanceStatus) => {
      setSheets((prev) => {
        const sheet = prev[selectedDate] ?? generateSeededDaySheet(selectedDate, true);
        const existing = sheet.records[rollNo];
        if (!existing) return prev;

        const nowTime = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        let checkInTime = existing.checkInTime;
        let engagement: SeatEngagementState = existing.engagement;
        let confidenceLabel = existing.confidenceLabel;
        let confidenceScore = existing.confidenceScore;

        if (newStatus === 'Absent') {
          checkInTime = '--';
          engagement = 'Empty';
          confidenceLabel = 'N/A';
          confidenceScore = null;
        } else {
          if (existing.checkInTime === '--') {
            checkInTime = newStatus === 'Late' ? '09:14 AM' : nowTime;
          }
          if (existing.engagement === 'Empty') {
            engagement = 'Attentive';
          }
          confidenceLabel = 'Verified (Manual)';
          confidenceScore = 100;
        }

        return {
          ...prev,
          [selectedDate]: {
            ...sheet,
            records: {
              ...sheet.records,
              [rollNo]: {
                ...existing,
                status: newStatus,
                checkInTime,
                verificationMethod: 'Manual Override',
                confidenceLabel,
                confidenceScore,
                needsReview: false,
                reviewReason: undefined,
                engagement,
              },
            },
          },
        };
      });
    },
    [selectedDate]
  );

  // Verify a flagged low-light alert directly as Present via Manual Override
  const resolveReviewFlag = useCallback(
    (rollNo: string, confirmStatus: AttendanceStatus = 'Present') => {
      updateStudentStatus(rollNo, confirmStatus);
    },
    [updateStudentStatus]
  );

  // Toggle anonymized seat engagement state (Attentive <-> Distracted) for demo testing
  const toggleSeatEngagement = useCallback(
    (rollNo: string) => {
      setSheets((prev) => {
        const sheet = prev[selectedDate];
        if (!sheet) return prev;
        const rec = sheet.records[rollNo];
        if (!rec || rec.status === 'Absent') return prev;
        const nextEngagement: SeatEngagementState =
          rec.engagement === 'Attentive' ? 'Distracted' : 'Attentive';
        return {
          ...prev,
          [selectedDate]: {
            ...sheet,
            records: {
              ...sheet.records,
              [rollNo]: {
                ...rec,
                engagement: nextEngagement,
              },
            },
          },
        };
      });
    },
    [selectedDate]
  );

  // 3-second animated Live Class Scan
  const triggerLiveClassScan = useCallback(() => {
    if (scanState.isScanning) return;

    const totalDurationMs = 3000;
    const tickMs = 60;
    const startTime = Date.now();

    setScanState({
      isScanning: true,
      progress: 4,
      activeRow: 0,
      stageLabel: 'Syncing rotating Smart QR check-in tokens...',
      scannedSeats: 2,
      lastScanResult: null,
    });

    scanTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = Math.min(1, elapsed / totalDurationMs);
      const progress = Math.round(ratio * 100);
      const activeRow = Math.min(5, Math.floor(ratio * 6));
      const scannedSeats = Math.min(60, Math.round(ratio * 60));

      let stageLabel = 'Syncing rotating Smart QR check-in tokens...';
      if (ratio >= 0.32 && ratio < 0.72) {
        stageLabel = `Mapping anonymized Edge-CV posture zones (Row ${String.fromCharCode(65 + activeRow)})...`;
      } else if (ratio >= 0.72) {
        stageLabel = 'Purging volatile camera buffers (0 raw photos stored)...';
      }

      if (ratio >= 1) {
        if (scanTimerRef.current !== null) {
          window.clearInterval(scanTimerRef.current);
          scanTimerRef.current = null;
        }

        let summary: ScanState['lastScanResult'] = null;
        setSheets((prev) => {
          const prevSheet = prev[selectedDate];
          const { sheet, flaggedRollNos } = generateSimulatedScanSheet(
            selectedDate,
            prevSheet?.scanCount ?? 0
          );

          const allRecs = Object.values(sheet.records);
          summary = {
            flaggedRollNos,
            presentCount: allRecs.filter((r) => r.status === 'Present').length,
            lateCount: allRecs.filter((r) => r.status === 'Late').length,
            absentCount: allRecs.filter((r) => r.status === 'Absent').length,
            timestamp: sheet.lastScannedAt ?? 'Just now',
          };

          return {
            ...prev,
            [selectedDate]: sheet,
          };
        });

        setScanState({
          isScanning: false,
          progress: 100,
          activeRow: 5,
          stageLabel: 'Scan complete — 0 photos retained',
          scannedSeats: 60,
          lastScanResult: summary,
        });
      } else {
        setScanState((prev) => ({
          ...prev,
          progress,
          activeRow,
          stageLabel,
          scannedSeats,
        }));
      }
    }, tickMs);
  }, [scanState.isScanning, selectedDate]);

  const dismissScanResult = useCallback(() => {
    setScanState((prev) => ({ ...prev, lastScanResult: null }));
  }, []);

  // Compute live KPI metrics for the selected date
  const metrics = useMemo(() => {
    const recordsList = STUDENTS.map((s) => currentSheet.records[s.rollNo]).filter(Boolean);
    const total = STUDENTS.length;
    const present = recordsList.filter((r) => r.status === 'Present').length;
    const late = recordsList.filter((r) => r.status === 'Late').length;
    const absent = recordsList.filter((r) => r.status === 'Absent').length;
    const needsReview = recordsList.filter((r) => r.needsReview).length;

    const attended = present + late;
    const attentive = recordsList.filter((r) => r.engagement === 'Attentive').length;
    const distracted = recordsList.filter((r) => r.engagement === 'Distracted').length;
    const engagementScore = attended > 0 ? Math.round((attentive / attended) * 100) : 0;
    const presentRate = Math.round((present / total) * 100);
    const attendanceRate = Math.round((attended / total) * 100);

    return {
      total,
      present,
      late,
      absent,
      attended,
      needsReview,
      attentive,
      distracted,
      engagementScore,
      presentRate,
      attendanceRate,
    };
  }, [currentSheet]);

  // Quick attendance ratios for the past 7 days strip
  const past7DaysSummary = useMemo(() => {
    return getPastDaysISO(7).map((dateIso) => {
      const sheet = sheets[dateIso];
      if (!sheet) {
        return { dateIso, presentCount: 0, total: STUDENTS.length };
      }
      const presentCount = Object.values(sheet.records).filter(
        (r) => r.status === 'Present' || r.status === 'Late'
      ).length;
      return { dateIso, presentCount, total: STUDENTS.length };
    });
  }, [sheets]);

  return {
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
  };
}
