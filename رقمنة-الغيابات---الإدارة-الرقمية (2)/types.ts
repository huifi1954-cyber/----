
export enum UserRole {
  TEACHER = 'TEACHER',
  SUPERVISOR = 'SUPERVISOR'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  schoolCode: string; // The secret room code for school-wide synchronization
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  status: 'present' | 'absent' | 'late';
}

export interface AbsenceRecord {
  id: string;
  date: string; // ISO string
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName: string;
  reason: 'absent' | 'late';
  messageToSupervisor?: string;
  priority?: 'normal' | 'high';
}

export interface SchoolStats {
  totalAbsencesToday: number;
  totalLateToday: number;
  mostAbsentStudent: string;
}
