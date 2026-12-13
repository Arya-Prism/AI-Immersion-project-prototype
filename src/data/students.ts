import {
  AttendanceStatus,
  DailyAttendanceRecord,
  DayAttendanceSheet,
  SeatEngagementState,
  StudentProfile,
  VerificationMethod,
} from '../types/attendance';

const INDIAN_STUDENT_NAMES: string[] = [
  'Aarav Sharma',
  'Ananya Iyer',
  'Rohan Kulkarni',
  'Diya Nair',
  'Vikramaditya Rao',
  'Sneha Deshmukh',
  'Karthik Subramanian',
  'Meera Krishnan',
  'Arjun Verma',
  'Priya Patel',
  'Siddharth Menon',
  'Kavya Reddy',
  'Aditya Joshi',
  'Ishita Banerjee',
  'Pranav Choudhary',
  'Nandini Pillai',
  'Harshvardhan Singh',
  'Tanvi Agarwal',
  'Nikhil Bhatia',
  'Riya Sengupta',
  'Devansh Malhotra',
  'Shruti Gokhale',
  'Varun Deshpande',
  'Aishwarya Sundaram',
  'Akshay Tiwari',
  'Pooja Nambiar',
  'Rahul Chatterjee',
  'Aditi Venkatesh',
  'Kunal Saxena',
  'Bhavana Hegde',
  'Shubham Mishra',
  'Neha Kulkarni',
  'Gaurav Srivastava',
  'Swati Balakrishnan',
  'Manish Chauhan',
  'Divya Raghavan',
  'Yashwant Pawar',
  'Pallavi Mukerjee',
  'Abhishek Pandey',
  'Ritika Kapoor',
  'Saurabh Tripathi',
  'Lakshmi Narayanan',
  'Tejaswini Joshi',
  'Pratiksha More',
  'Vivek Mahajan',
  'Keerthana Suresh',
  'Anirudh Bhattacharya',
  'Smriti Bhardwaj',
  'Deepak Yadav',
  'Madhuri Kamath',
  'Rishabh Jain',
  'Apoorva Shinde',
  'Sandeep Rajagopal',
  'Harini Balasubramanian',
  'Chirag Mehta',
  'Vanshika Arora',
  'Omkar Sawant',
  'Gayathri Ramaswamy',
  'Tushar Goyal',
  'Sanika Patwardhan',
];

export const ROW_LABELS = ['Row A', 'Row B', 'Row C', 'Row D', 'Row E', 'Row F'] as const;

export const STUDENTS: StudentProfile[] = INDIAN_STUDENT_NAMES.map((name, idx) => {
  const rollNumberNum = String(idx + 1).padStart(3, '0');
  const rowIndex = Math.floor(idx / 10);
  const seatIndex = idx % 10;
  const rowLetter = String.fromCharCode(65 + rowIndex);
  const seatNum = String(seatIndex + 1).padStart(2, '0');
  const zone: StudentProfile['zone'] =
    rowIndex < 2 ? 'Front Zone' : rowIndex < 4 ? 'Middle Zone' : 'Back Zone';

  return {
    rollNo: `26CS${rollNumberNum}`,
    name,
    rowIndex,
    seatIndex,
    seatLabel: `${rowLetter}-${seatNum}`,
    zone,
  };
});

/** Format a Date object into local YYYY-MM-DD */
export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

/** Return array of past N days (including today), ordered most recent first or chronological */
export function getPastDaysISO(count = 7): string[] {
  const days: string[] = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let offset = count - 1; offset >= 0; offset--) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    days.push(formatDateISO(d));
  }
  return days;
}

export function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortChipDate(isoDate: string): { weekday: string; dayNum: string; isToday: boolean } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const todayIso = getTodayISO();
  return {
    weekday: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: String(d).padStart(2, '0'),
    isToday: isoDate === todayIso,
  };
}

/** Deterministic PRNG from string seed so every date has stable realistic records */
function seededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatCheckInTime(minuteOffsetFrom855: number): string {
  const totalMinutes = 8 * 60 + 55 + minuteOffsetFrom855;
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

/**
 * Build a realistic seeded attendance sheet for any date.
 * Includes ~52-55 Present, 2-3 Late, 3-5 Absent, and 1-2 low-light angle flags on today's default sheet.
 */
export function generateSeededDaySheet(isoDate: string, includeReviewFlags = true): DayAttendanceSheet {
  const rand = seededRandom(`classvision-${isoDate}`);
  const records: Record<string, DailyAttendanceRecord> = {};

  // Pick 2 back-corner / window-glare seats for realistic low-light edge-case review
  const backRowCandidates = STUDENTS.filter((s) => s.rowIndex >= 4 && (s.seatIndex <= 1 || s.seatIndex >= 8));
  const flaggedIndices = new Set<string>();
  if (includeReviewFlags && backRowCandidates.length >= 2) {
    const firstIdx = Math.floor(rand() * backRowCandidates.length);
    const secondIdx = (firstIdx + 3) % backRowCandidates.length;
    flaggedIndices.add(backRowCandidates[firstIdx].rollNo);
    flaggedIndices.add(backRowCandidates[secondIdx].rollNo);
  }

  STUDENTS.forEach((student) => {
    const r = rand();
    const isFlagged = flaggedIndices.has(student.rollNo);

    let status: AttendanceStatus = 'Present';
    if (!isFlagged) {
      if (r < 0.068) {
        status = 'Absent';
      } else if (r < 0.11) {
        status = 'Late';
      }
    }

    const baseLux =
      student.rowIndex < 2
        ? 440 + Math.floor(rand() * 55)
        : student.rowIndex < 4
        ? 390 + Math.floor(rand() * 50)
        : 310 + Math.floor(rand() * 65);

    if (status === 'Absent') {
      records[student.rollNo] = {
        rollNo: student.rollNo,
        checkInTime: '--',
        verificationMethod: 'Not Recorded',
        confidenceLabel: 'N/A',
        confidenceScore: null,
        needsReview: false,
        status: 'Absent',
        engagement: 'Empty',
        lightingLux: baseLux,
      };
      return;
    }

    if (isFlagged) {
      const checkInOffset = 4 + Math.floor(rand() * 6);
      records[student.rollNo] = {
        rollNo: student.rollNo,
        checkInTime: formatCheckInTime(checkInOffset),
        verificationMethod: 'Edge-CV Zone Match',
        confidenceLabel: 'Low-Light Angle Alert — Verify',
        confidenceScore: 71 + Math.floor(rand() * 7),
        needsReview: true,
        reviewReason:
          student.seatIndex >= 8
            ? 'Back-right window glare / oblique camera angle'
            : 'Low-light shadow in rear aisle zone',
        status: 'Present',
        engagement: 'Attentive',
        lightingLux: 145 + Math.floor(rand() * 35),
      };
      return;
    }

    const checkInOffset =
      status === 'Late' ? 12 + Math.floor(rand() * 11) : Math.floor(rand() * 10);
    const methodRoll = rand();
    const verificationMethod: VerificationMethod =
      methodRoll < 0.56
        ? 'Smart QR + Edge-CV'
        : methodRoll < 0.85
        ? 'Smart QR'
        : 'Edge-CV Zone Match';

    const conf = 96 + Math.floor(rand() * 4); // 96..99

    // Realistic classroom engagement probability (higher in front rows, slight dip in back rows)
    const attentiveProb = student.rowIndex < 2 ? 0.92 : student.rowIndex < 4 ? 0.86 : 0.76;
    const engagement: SeatEngagementState = rand() < attentiveProb ? 'Attentive' : 'Distracted';

    records[student.rollNo] = {
      rollNo: student.rollNo,
      checkInTime: formatCheckInTime(checkInOffset),
      verificationMethod,
      confidenceLabel: `High (${conf}%)`,
      confidenceScore: conf,
      needsReview: false,
      status,
      engagement,
      lightingLux: baseLux,
    };
  });

  return {
    date: isoDate,
    records,
    lastScannedAt: '09:05 AM',
    scanCount: 1,
  };
}

/**
 * Generates a fresh simulated Live Class Scan result for the selected date.
 * Explicitly flags exactly 2 low-light/angle edge cases for faculty review.
 */
export function generateSimulatedScanSheet(isoDate: string, prevScanCount: number): {
  sheet: DayAttendanceSheet;
  flaggedRollNos: string[];
} {
  const rand = seededRandom(`live-scan-${isoDate}-${prevScanCount + 1}-${Date.now() % 10000}`);
  const records: Record<string, DailyAttendanceRecord> = {};

  // Always pick exactly 2 distinct rear/edge seats for Low-Light Angle Alert
  const edgePool = STUDENTS.filter(
    (s) => s.rowIndex >= 4 && (s.seatIndex === 0 || s.seatIndex === 1 || s.seatIndex === 8 || s.seatIndex === 9)
  );
  const firstPick = edgePool[Math.floor(rand() * edgePool.length)];
  const remainingPool = edgePool.filter((s) => s.rollNo !== firstPick.rollNo && s.seatIndex !== firstPick.seatIndex);
  const secondPick = remainingPool[Math.floor(rand() * remainingPool.length)] || edgePool[0];
  const flaggedRollNos = [firstPick.rollNo, secondPick.rollNo];
  const flaggedSet = new Set(flaggedRollNos);

  const now = new Date();
  const formattedNow = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  STUDENTS.forEach((student) => {
    const r = rand();
    const isFlagged = flaggedSet.has(student.rollNo);

    const baseLux =
      student.rowIndex < 2
        ? 450 + Math.floor(rand() * 45)
        : student.rowIndex < 4
        ? 395 + Math.floor(rand() * 45)
        : 320 + Math.floor(rand() * 55);

    if (isFlagged) {
      records[student.rollNo] = {
        rollNo: student.rollNo,
        checkInTime: formatCheckInTime(5 + Math.floor(rand() * 5)),
        verificationMethod: 'Edge-CV Zone Match',
        confidenceLabel: 'Low-Light Angle Alert — Verify',
        confidenceScore: 73 + Math.floor(rand() * 5),
        needsReview: true,
        reviewReason:
          student.seatIndex >= 8
            ? 'Window backlight glare & steep edge angle'
            : 'Rear corner low ambient lighting (<180 lx)',
        status: 'Present',
        engagement: 'Attentive',
        lightingLux: 140 + Math.floor(rand() * 35),
      };
      return;
    }

    let status: AttendanceStatus = 'Present';
    if (r < 0.065) {
      status = 'Absent';
    } else if (r < 0.105) {
      status = 'Late';
    }

    if (status === 'Absent') {
      records[student.rollNo] = {
        rollNo: student.rollNo,
        checkInTime: '--',
        verificationMethod: 'Not Recorded',
        confidenceLabel: 'N/A',
        confidenceScore: null,
        needsReview: false,
        status: 'Absent',
        engagement: 'Empty',
        lightingLux: baseLux,
      };
      return;
    }

    const checkInOffset = status === 'Late' ? 11 + Math.floor(rand() * 9) : Math.floor(rand() * 9);
    const verificationMethod: VerificationMethod =
      rand() < 0.62 ? 'Smart QR + Edge-CV' : rand() < 0.88 ? 'Smart QR' : 'Edge-CV Zone Match';
    const conf = 97 + Math.floor(rand() * 3); // 97..99
    const attentiveProb = student.rowIndex < 2 ? 0.93 : student.rowIndex < 4 ? 0.87 : 0.78;
    const engagement: SeatEngagementState = rand() < attentiveProb ? 'Attentive' : 'Distracted';

    records[student.rollNo] = {
      rollNo: student.rollNo,
      checkInTime: formatCheckInTime(checkInOffset),
      verificationMethod,
      confidenceLabel: `High (${conf}%)`,
      confidenceScore: conf,
      needsReview: false,
      status,
      engagement,
      lightingLux: baseLux,
    };
  });

  return {
    sheet: {
      date: isoDate,
      records,
      lastScannedAt: formattedNow,
      scanCount: prevScanCount + 1,
    },
    flaggedRollNos,
  };
}

/** Export the selected date's 60-student register as an RFC-4180 CSV download */
export function exportDaySheetToCSV(sheet: DayAttendanceSheet): void {
  const headers = [
    'Roll No.',
    'Student Name',
    'Date',
    'Check-In Time',
    'Verification Method',
    'Confidence / Accuracy Flag',
    'Daily Status',
  ];

  const escapeCsv = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const rows = STUDENTS.map((student) => {
    const rec = sheet.records[student.rollNo];
    return [
      student.rollNo,
      student.name,
      sheet.date,
      rec?.checkInTime ?? '--',
      rec?.verificationMethod ?? 'Not Recorded',
      rec?.confidenceLabel ?? 'N/A',
      rec?.status ?? 'Absent',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ClassVision_BE-SecA_${sheet.date}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
