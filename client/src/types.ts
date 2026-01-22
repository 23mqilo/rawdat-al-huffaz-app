
export enum SessionType {
  FAJR = 'فجر',
  MAGHRIB = 'مغرب'
}

export enum AttendanceStatus {
  PRESENT = 'حاضر',
  ABSENT = 'غائب',
  LATE = 'متأخر'
}

export enum ProgressQuality {
  EXCELLENT = 'ممتاز',
  GOOD = 'جيد',
  NEEDS_FIXING = 'يحتاج تثبيت'
}

export enum HadithStatus {
  NOT_STARTED = 'لم يحفظ',
  IN_PROGRESS = 'قيد الحفظ',
  MASTERED = 'متقن'
}

export interface Certificate {
  id: string;
  title: string;
  date: string;
  image?: string; // base64 string
  type: 'حفظ' | 'سلوك' | 'مواظبة' | 'عام';
}

export interface Student {
  id: string;
  name: string;
  title: string; // لقب
  parentPhone: string;
  stars: number;
  badges: string[];
  notes: string[];
  certificates: Certificate[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  session: SessionType;
  status: AttendanceStatus;
}

export interface HifzRecord {
  id: string;
  studentId: string;
  date: string;
  session: SessionType;
  surah: string;
  fromAyah: number;
  toAyah: number;
  quality: ProgressQuality;
  amount: 'ربع' | 'نصف' | 'حزب' | 'جزء';
}

export interface MurajaahRecord {
  id: string;
  studentId: string;
  date: string;
  session: SessionType;
  content: string;
  quality: ProgressQuality;
}

export interface HadithRecord {
  id: string;
  studentId: string;
  hadithNumber: number;
  date: string;
  status: HadithStatus;
  stars: number; // 1, 2, or 3 stars manually awarded
  notes: string;
}

export interface Team {
  id: string;
  name: string;
  stars: number;
  studentIds: string[];
  color: string; // Hex color for the team theme
}

export interface AppData {
  students: Student[];
  attendance: AttendanceRecord[];
  hifz: HifzRecord[];
  murajaah: MurajaahRecord[];
  hadith: HadithRecord[];
  teams: Team[];
  securityPin?: string; // Optional security PIN
}
