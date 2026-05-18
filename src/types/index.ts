export type AttendanceStatus = 'present' | 'absent'

export const COURSE_STATUS = {
  ACTIVE: 1,
  ARCHIVED: 2,
} as const

export type CourseStatus = (typeof COURSE_STATUS)[keyof typeof COURSE_STATUS]

export interface Student {
  id: number
  name: string
  email: string
  created_at: string
}

export interface Course {
  id: number
  name: string
  professor_name: string
  status: CourseStatus
  created_at: string
}

export interface Session {
  id: number
  course_id: number
  session_date: string
  created_at: string
}

export interface Enrollment {
  id: number
  course_id: number
  student_id: number
  enrolled_at: string
}

export interface AttendanceRecord {
  id: number
  session_id: number
  student_id: number
  status: AttendanceStatus
  created_at: string
}

export interface AbsenteeReport {
  studentId: number
  name: string
  email: string
  absenceCount: number
  totalSessions: number
  absenceRate: number
}

export interface CourseStats {
  courseId: number
  courseName: string
  professorName: string
  totalSessions: number
  totalStudents: number
  averageAttendanceRate: number
  studentsAtRisk: number
}
