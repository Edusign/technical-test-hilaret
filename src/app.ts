import express from 'express'
import studentsRouter from './routes/students'
import coursesRouter from './routes/courses'
import attendanceRouter from './routes/attendance'

const app = express()

app.use(express.json())
app.use('/students', studentsRouter)
app.use('/courses', coursesRouter)
app.use('/attendance', attendanceRouter)

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

export default app
