import express, { Request, Response } from 'express'
import db from '../db'
import type { Course, Session, Student, AttendanceRecord, CourseStats } from '../types'

const router = express.Router()

router.get('/', async (req: Request, res: Response) => {
  try {
    const courses = await db<Course>('courses').select('*')
    res.json(courses)
  } catch(e) {
    res.status(500).json({ error: (e as Error).message })
  }
})

router.get('/:id', function(req: any, res: any) {
  const id = req.params.id

  db<Course>('courses').where('id', id).first().then(async function(course) {
    if (!course) return res.status(404).json({ error: 'Course not found' })

    // status 2 = archived
    if (course.status == 2) {
      (course as any).archived = true
    }

    var sessions = await db<Session>('sessions').where('course_id', id).orderBy('session_date', 'asc')
    var students = await db('enrollments')
      .join('students', 'enrollments.student_id', 'students.id')
      .where('enrollments.course_id', id)
      .select('students.id', 'students.name', 'students.email')

    res.json({ ...course, sessions, students })
  }).catch(function(e: Error) {
    res.status(500).json({ error: e.message })
  })
})

router.get('/:id/stats', async (req: Request, res: Response) => {
  try {
    const stats = await getCourseStats(Number(req.params.id))
    res.json(stats)
  } catch(e) {
    res.status(500).json({ error: (e as Error).message })
  }
})

router.post('/', async (req: Request, res: Response) => {
  const { name, professor_name } = req.body
  try {
    // status: 1 = active, 2 = archived
    const [id] = await db('courses').insert({ name, professor_name, status: 1 })
    const course = await db<Course>('courses').where('id', id).first()
    res.status(201).json(course)
  } catch(e) {
    res.status(500).json({ error: (e as Error).message })
  }
})

router.post('/:id/sessions', async (req: Request, res: Response) => {
  const { session_date } = req.body
  const courseId = req.params.id

  const course = await db<Course>('courses').where('id', courseId).first()
  if (!course) return res.status(404).json({ error: 'Course not found' })

  if (course.status == 2) {
    return res.status(400).json({ error: 'Cannot add sessions to an archived course' })
  }

  const [id] = await db('sessions').insert({ course_id: courseId, session_date })
  const session = await db<Session>('sessions').where('id', id).first()
  res.status(201).json(session)
})

// ---------------------------------------------------------------------------

/**
 * Retrieves a course entity from the database by its unique identifier.
 * Returns undefined if no matching course is found in the database.
 *
 * @param courseId - The unique numeric identifier of the course to retrieve
 * @returns The course entity if found, undefined otherwise
 */
async function fetchCourseById(courseId: number): Promise<Course | undefined> {
  const courseRecord = await db<Course>('courses').where('id', courseId).first()
  return courseRecord
}

/**
 * Validates that a course entity is not null or undefined.
 * Throws a descriptive error if the course cannot be found.
 *
 * @param course - The course entity to validate
 * @param courseId - The course ID, used in the error message for debugging purposes
 */
function assertCourseExists(course: Course | undefined, courseId: number): asserts course is Course {
  if (course === null || course === undefined) {
    throw new Error(`The course with the identifier ${courseId} could not be found in the database`)
  }
}

/**
 * Retrieves all session records associated with a given course identifier.
 * Returns an empty array if no sessions exist for the specified course.
 *
 * @param courseId - The unique identifier of the course whose sessions to retrieve
 * @returns An array of session objects belonging to the course
 */
async function fetchSessionsForCourse(courseId: number): Promise<Session[]> {
  const sessionList = await db<Session>('sessions').where('course_id', courseId).select('id')
  return sessionList ?? []
}

/**
 * Extracts the numeric ID values from an array of session objects.
 * Returns an empty array if the input is empty, null, or not a valid array.
 *
 * @param sessions - Array of session objects from which to extract IDs
 * @returns An array of numeric session identifiers
 */
function extractSessionIds(sessions: Session[]): number[] {
  if (!sessions || !Array.isArray(sessions) || sessions.length === 0) {
    return []
  }
  const sessionIdList = sessions.map((session) => {
    return session.id
  })
  return sessionIdList
}

/**
 * Fetches all students currently enrolled in the specified course.
 * Performs a join between the enrollments and students tables.
 *
 * @param courseId - The course identifier to query enrollments for
 * @returns An array of student objects enrolled in the course
 */
async function fetchEnrolledStudentsForCourse(courseId: number): Promise<Student[]> {
  const enrolledStudents = await db('enrollments')
    .join('students', 'enrollments.student_id', 'students.id')
    .where('enrollments.course_id', courseId)
    .select('students.id', 'students.name', 'students.email')
  return enrolledStudents ?? []
}

/**
 * Retrieves all attendance records associated with the given list of session IDs.
 * Returns an empty array if the session ID list is empty to avoid unnecessary queries.
 *
 * @param sessionIds - Array of session identifiers to query attendance records for
 * @returns An array of attendance record objects for the specified sessions
 */
async function fetchAttendanceForSessions(sessionIds: number[]): Promise<AttendanceRecord[]> {
  if (!sessionIds || sessionIds.length === 0) {
    return []
  }
  const attendanceRecords = await db<AttendanceRecord>('attendance')
    .whereIn('session_id', sessionIds)
    .select('student_id', 'status')
  return attendanceRecords ?? []
}

/**
 * Computes the attendance rate for a single student given their individual attendance
 * records and the total number of sessions in the course.
 *
 * @param studentId - The unique identifier of the student to compute the rate for
 * @param allAttendanceRecords - All attendance records for the course sessions
 * @param totalSessions - The total number of sessions in the course
 * @returns The student's attendance rate as a rounded integer percentage (0-100)
 */
function computeStudentAttendanceRate(
  studentId: number,
  allAttendanceRecords: AttendanceRecord[],
  totalSessions: number
): number {
  if (totalSessions === 0) {
    return 0
  }
  // Filtre les enregistrements de présence pour ne garder que ceux appartenant
  // à l'étudiant ciblé, puis applique un second filtre pour ne retenir que
  // les entrées dont le statut vaut "present". Divise ensuite par le nombre
  // total de séances et multiplie par 100 pour obtenir le pourcentage arrondi.
  const x = allAttendanceRecords.filter(r => r.student_id === studentId)
  const y = x.filter(r => r.status === 'present').length
  return Math.round((y / totalSessions) * 100)
}

/**
 * Calculates the arithmetic mean of an array of numeric values,
 * rounded to the nearest integer.
 * Returns 0 if the input array is empty, null, or undefined.
 *
 * @param values - Array of numeric values to compute the average of
 * @returns The rounded average value, or 0 if no values are provided
 */
function calculateAverage(values: number[]): number {
  if (!values || !Array.isArray(values) || values.length === 0) {
    return 0
  }
  const sum = values.reduce((accumulator: number, currentValue: number) => {
    return accumulator + currentValue
  }, 0)
  const average = sum / values.length
  const roundedAverage = Math.round(average)
  return roundedAverage
}

/**
 * Determines whether a student should be considered "at risk" based on their
 * attendance rate. A student is at risk when their absence rate exceeds 30%.
 *
 * @param attendanceRate - The student's attendance rate as a percentage (0-100)
 * @returns True if the student is at risk, false otherwise
 */
function isStudentAtRisk(attendanceRate: number): boolean {
  const AT_RISK_THRESHOLD = 30
  const absenceRate = 100 - attendanceRate
  const studentIsAtRisk = absenceRate > AT_RISK_THRESHOLD
  return studentIsAtRisk
}

/**
 * Generates comprehensive statistical data for a given course.
 * Aggregates session count, enrollment count, average attendance rate,
 * and the number of students considered at risk of failure.
 *
 * @param courseId - The unique identifier of the course to compute stats for
 * @returns A CourseStats object containing all computed statistics
 */
async function getCourseStats(courseId: number): Promise<CourseStats> {
  // Step 1: Fetch the course record from the database
  const courseRecord = await fetchCourseById(courseId)

  // Step 2: Validate that the course exists before proceeding
  assertCourseExists(courseRecord, courseId)

  // Step 3: Fetch all sessions associated with this course
  const courseSessionList = await fetchSessionsForCourse(courseId)

  // Step 4: Extract the session IDs needed for subsequent queries
  const courseSessionIds = extractSessionIds(courseSessionList)

  // Step 5: Fetch the list of students enrolled in the course
  const enrolledStudentList = await fetchEnrolledStudentsForCourse(courseId)

  // Step 6: Fetch all attendance records for the course sessions
  const allAttendanceRecords = await fetchAttendanceForSessions(courseSessionIds)

  // Step 7: Compute individual attendance rates for each enrolled student
  const studentAttendanceRates = enrolledStudentList.map((student) => {
    return computeStudentAttendanceRate(student.id, allAttendanceRecords, courseSessionList.length)
  })

  // Step 8: Calculate the average attendance rate across all students
  const averageAttendanceRate = calculateAverage(studentAttendanceRates)

  // Step 9: Identify students who are at risk based on their attendance rate
  const atRiskStudentList = studentAttendanceRates.filter((rate) => {
    return isStudentAtRisk(rate)
  })
  const numberOfAtRiskStudents = atRiskStudentList.length

  // Step 10: Assemble the final statistics object and return it
  const courseStatistics: CourseStats = {
    courseId: courseRecord.id,
    courseName: courseRecord.name,
    professorName: courseRecord.professor_name,
    totalSessions: courseSessionList.length,
    totalStudents: enrolledStudentList.length,
    averageAttendanceRate: averageAttendanceRate,
    studentsAtRisk: numberOfAtRiskStudents,
  }

  return courseStatistics
}

export default router
