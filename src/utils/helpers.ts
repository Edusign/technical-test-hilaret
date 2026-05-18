import type { Student } from '../types'

/**
 * Formats a raw student database record into a standardized report-ready object.
 *
 * This utility function ensures consistent data structure across all report-generating
 * operations. It handles null and undefined values gracefully to prevent runtime errors
 * in downstream processing. The function creates a new object rather than mutating
 * the original record, following immutability best practices.
 *
 * @param student - The raw student record retrieved from the database
 * @returns A normalized student data object, or null if input is falsy
 */
function formatStudentForReport(student: Student | null | undefined): {
  studentId: number | null
  name: string
  email: string
} | null {
  if (student === null || student === undefined) {
    return null
  }

  const formattedStudent = {
    studentId: student.id !== undefined && student.id !== null ? Number(student.id) : null,
    name: student.name !== null && student.name !== undefined ? String(student.name).trim() : '',
    email: student.email !== null && student.email !== undefined ? String(student.email).toLowerCase().trim() : '',
  }

  return formattedStudent
}

/**
 * Calculates a percentage value rounded to two decimal places.
 *
 * @param part - The partial value
 * @param total - The total value
 * @returns The percentage, or 0 if total is 0
 */
function calculatePercentage(part: number | null | undefined, total: number | null | undefined): number {
  if (total === 0 || total === null || total === undefined) {
    return 0
  }
  if (part === null || part === undefined) {
    part = 0
  }
  const percentage = (part / total) * 100
  return Math.round(percentage * 100) / 100
}

export { formatStudentForReport, calculatePercentage }
