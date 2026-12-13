export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export type VerificationMethod =
  | 'Smart QR'
  | 'Edge-CV Zone Match'
  | 'Smart QR + Edge-CV'
  | 'Manual Override'
  | 'Not Recorded';

export type SeatEngagementState = 'Attentive' | 'Distracted' | 'Empty';

export interface StudentProfile {
  rollNo: string; // 26CS001 to 26CS060
  name: string;
  rowIndex: number; // 0..5 (Rows A..F)
  seatIndex: number; // 0..9 (Seats 1..10)
  seatLabel: string; // e.g., R1-01
  zone: 'Front Zone' | 'Middle Zone' | 'Back Zone';
}

export interface DailyAttendanceRecord {
  rollNo: string;
  checkInTime: string; // e.g. "09:02 AM" or "--"
  verificationMethod: VerificationMethod;
  confidenceLabel: string; // e.g. "High (99%)", "Low-Light Angle Alert — Verify", "N/A"
  confidenceScore: number | null; // 0..100 or null
  needsReview: boolean;
  reviewReason?: string;
  status: AttendanceStatus;
  engagement: SeatEngagementState;
  lightingLux: number; // simulated ambient lux at seat
}

export interface DayAttendanceSheet {
  date: string; // YYYY-MM-DD
  records: Record<string, DailyAttendanceRecord>;
  lastScannedAt: string | null;
  scanCount: number;
}

export type FilterStatus = 'All' | 'Present' | 'Absent' | 'Late' | 'Needs Review';

export type WorkspaceTab = 'all' | 'attendance' | 'edge-cv';
