exports.up = function(knex) {
  return knex.schema.createTable('sessions', function(table) {
    table.increments('id').primary()
    table.integer('course_id').unsigned().references('courses.id').notNullable()
    table.date('session_date').notNullable()
    table.timestamp('created_at').defaultTo(knex.fn.now())
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('sessions')
}
