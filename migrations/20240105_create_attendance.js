exports.up = function(knex) {
  return knex.schema.createTable('attendance', function(table) {
    table.increments('id').primary()
    table.integer('session_id').unsigned().references('sessions.id').notNullable()
    table.integer('student_id').unsigned().references('students.id').notNullable()
    table.string('status').notNullable() // 'present' | 'absent'
    table.timestamp('created_at').defaultTo(knex.fn.now())
    table.unique(['session_id', 'student_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('attendance')
}
