exports.seed = async function(knex) {
  await knex('attendance').del()
  await knex('enrollments').del()
  await knex('sessions').del()
  await knex('courses').del()
  await knex('students').del()

  await knex('students').insert([
    { id: 1, name: 'Alice Martin',   email: 'alice@example.com'  },
    { id: 2, name: 'Bob Dupont',     email: 'bob@example.com'    },
    { id: 3, name: 'Claire Bernard', email: 'claire@example.com' },
    { id: 4, name: 'David Petit',    email: 'david@example.com'  },
    { id: 5, name: 'Emma Leroy',     email: 'emma@example.com'   },
  ])

  await knex('courses').insert([
    { id: 1, name: 'Mathématiques', professor_name: 'Dr. Moreau', status: 1 },
    { id: 2, name: 'Anglais',       professor_name: 'Prof. Smith', status: 1 },
    { id: 3, name: 'Histoire',      professor_name: 'Dr. Laurent', status: 2 },
  ])

  // 10 sessions for Maths (course 1)
  const mathSessions = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    course_id: 1,
    session_date: `2024-09-${String(i + 1).padStart(2, '0')}`
  }))

  // 5 sessions for Anglais (course 2)
  const engSessions = Array.from({ length: 5 }, (_, i) => ({
    id: 11 + i,
    course_id: 2,
    session_date: `2024-09-${String(11 + i).padStart(2, '0')}`
  }))

  await knex('sessions').insert([...mathSessions, ...engSessions])

  await knex('enrollments').insert([
    { course_id: 1, student_id: 1 },
    { course_id: 1, student_id: 2 },
    { course_id: 1, student_id: 3 },
    { course_id: 1, student_id: 4 },
    { course_id: 1, student_id: 5 },
    { course_id: 2, student_id: 1 },
    { course_id: 2, student_id: 3 },
    { course_id: 2, student_id: 5 },
  ])

  // Maths attendance (sessions 1-10)
  // Alice  : 8/10 present → rate 80%
  // Bob    : 3/10 present → rate 30%  (high absenteeism)
  // Claire : 5/10 present → rate 50%
  // David  : 10/10 present → rate 100%
  // Emma   : 2/10 present → rate 20%  (high absenteeism)
  const mathStatuses = {
    1: ['present','present','present','present','present','present','present','present','absent','absent'],
    2: ['present','absent','absent','present','absent','absent','absent','absent','present','absent'],
    3: ['present','absent','present','absent','present','absent','present','absent','present','absent'],
    4: ['present','present','present','present','present','present','present','present','present','present'],
    5: ['absent','absent','present','absent','absent','present','absent','absent','absent','absent'],
  }

  // Anglais attendance (sessions 11-15)
  // Alice  : 5/5 present → rate 100%
  // Claire : 2/5 present → rate 40%
  // Emma   : 1/5 present → rate 20%
  const engStatuses = {
    1: ['present','present','present','present','present'],
    3: ['present','absent','absent','present','absent'],
    5: ['absent','absent','present','absent','absent'],
  }

  const attendance = []

  for (const [studentId, statuses] of Object.entries(mathStatuses)) {
    statuses.forEach((status, i) => {
      attendance.push({ session_id: i + 1, student_id: Number(studentId), status })
    })
  }

  for (const [studentId, statuses] of Object.entries(engStatuses)) {
    statuses.forEach((status, i) => {
      attendance.push({ session_id: 11 + i, student_id: Number(studentId), status })
    })
  }

  await knex('attendance').insert(attendance)
}
