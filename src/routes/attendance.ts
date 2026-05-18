import express, { Request, Response } from 'express'
import db from '../db'
import { formatStudentForReport } from '../utils/helpers'
import type { Session, Enrollment, AttendanceRecord, AttendanceStatus, AbsenteeReport } from '../types'

const router = express.Router()

// Mark attendance for a session
router.post('/', async (req: Request, res: Response) => {
  const { session_id, student_id, status } = req.body as {
    session_id: number
    student_id: number
    status: AttendanceStatus
  }

  const session = await db<Session>('sessions').where('id', session_id).first()
  if (!session) return res.status(404).json({ error: 'Session not found' })

  const enrollment = await db<Enrollment>('enrollments')
    .where('student_id', student_id)
    .where('course_id', session.course_id)
    .first()

  if (!enrollment) {
    return res.status(400).json({ error: 'Student not enrolled in this course' })
  }

  const existing = await db<AttendanceRecord>('attendance')
    .where('session_id', session_id)
    .where('student_id', student_id)
    .first()

  if (existing) {
    await db<AttendanceRecord>('attendance').where('id', existing.id).update({ status })
    return res.json({ updated: true })
  }

  const [id] = await db('attendance').insert({ session_id, student_id, status })
  const record = await db<AttendanceRecord>('attendance').where('id', id).first()
  res.status(201).json(record)
})

// Get attendance rate for a student in a course
router.get('/student/:studentId/course/:courseId/rate', async (req: Request, res: Response) => {
  try {
    const { studentId, courseId } = req.params
    const rate = await getStudentAttendanceRate(Number(studentId), Number(courseId))
    res.json({ studentId, courseId, attendanceRate: rate })
  } catch(e) {
    res.status(500).json({ error: (e as Error).message })
  }
})

// Get students with high absence rate in a course
router.get('/course/:courseId/absentees', async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params
    const minAbsenceRate = req.query.minAbsenceRate ? Number(req.query.minAbsenceRate) : 30
    const report = await getCourseAbsenteesReport(Number(courseId), minAbsenceRate)
    res.json(report)
  } catch(e) {
    res.status(500).json({ error: (e as Error).message })
  }
})

/**
 * Calculates the attendance rate of a student for a given course.
 * Returns a percentage between 0 and 100.
 */
async function getStudentAttendanceRate(studentId: number, courseId: number): Promise<number> {
  const sessions = await db<Session>('sessions')
    .where('course_id', courseId)
    .select('id')

  const total = sessions.length
  if (total === 0) return 0

  const result = await db<AttendanceRecord>('attendance')
    .where('student_id', studentId)
    .where('status', 'present')
    .count('* as count')
    .first()

  const presentCount = Number(result!.count)
  return Math.round((presentCount / total) * 100)
}

/**
 * Returns students enrolled in a course whose absence rate exceeds minAbsenceRate.
 *
 * @param courseId - Course identifier
 * @param minAbsenceRate - Absence threshold as a percentage (0–100)
 * @returns Sorted list of students exceeding the threshold, with their absence stats
 *
 * @example
 * await getCourseAbsenteesReport(1, 30)
 * // [
 * //   { studentId: 5, name: "Emma Leroy", email: "emma@example.com", absenceCount: 8, totalSessions: 10, absenceRate: 80 },
 * // ]
 */
async function getCourseAbsenteesReport(courseId: number, minAbsenceRate: number): Promise<AbsenteeReport[]> {
  // TODO: implement this function
  throw new Error('Not implemented')
}

export default router
