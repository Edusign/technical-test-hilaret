exports.up = function(knex) {
  return knex.schema.createTable('enrollments', function(table) {
    table.increments('id').primary()
    table.integer('course_id').unsigned().references('courses.id').notNullable()
    table.integer('student_id').unsigned().references('students.id').notNullable()
    table.timestamp('enrolled_at').defaultTo(knex.fn.now())
    table.unique(['course_id', 'student_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('enrollments')
}
