exports.up = function(knex) {
  return knex.schema.createTable('courses', function(table) {
    table.increments('id').primary()
    table.string('name').notNullable()
    table.string('professor_name').notNullable()
    table.integer('status').defaultTo(1) // 1 = active, 2 = archived
    table.timestamp('created_at').defaultTo(knex.fn.now())
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('courses')
}
