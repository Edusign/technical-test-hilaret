import express from 'express'
import db from '../db'
import type { Student, Enrollment } from '../types'

const router = express.Router()

router.get('/', function(req: any, res: any) {
  db<Student>('students').select('*').then(function(data) {
    res.json(data)
  }).catch(function(err: Error) {
    console.log(err)
    res.status(500).json({ error: 'Internal error' })
  })
})

router.get('/:id', function(req: any, res: any) {
  var id = req.params.id
  db<Student>('students').where('id', id).first().then(function(student) {
    if (!student) {
      return res.status(404).json({ error: 'Student not found' })
    }
    db('enrollments')
      .join('courses', 'enrollments.course_id', 'courses.id')
      .where('enrollments.student_id', id)
      .select('courses.id', 'courses.name', 'courses.professor_name')
      .then(function(courses) {
        res.json({ ...student, courses })
      }).catch(function(err: Error) {
        console.log(err)
        res.status(500).json({ error: 'Internal error' })
      })
  }).catch(function(err: Error) {
    console.log(err)
    res.status(500).json({ error: 'Internal error' })
  })
})

router.post('/', async function(req: any, res: any) {
  const { name, email } = req.body
  try {
    const result = await db('students').insert({ name, email })
    const student = await db<Student>('students').where('id', result[0]).first()
    res.status(201).json(student)
  } catch(err) {
    console.log(err)
    res.status(500).json({ error: 'Internal error' })
  }
})

router.post('/:id/enroll', async function(req: any, res: any) {
  var id = req.params.id
  const { courseId } = req.body

  const student = await db<Student>('students').where('id', id).first()
  if (!student) {
    return res.status(404).json({ error: 'Student not found' })
  }

  const existing = await db<Enrollment>('enrollments')
    .where('student_id', id)
    .where('course_id', courseId)
    .first()

  if (existing) {
    return res.status(400).json({ error: 'Already enrolled' })
  }

  await db('enrollments').insert({ student_id: id, course_id: courseId })
  res.json({ success: true })
})

export default router
