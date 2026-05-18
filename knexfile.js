module.exports = {
  development: {
    client: 'better-sqlite3',
    connection: {
      filename: './edutrack.db'
    },
    migrations: {
      directory: './migrations'
    },
    seeds: {
      directory: './seeds'
    },
    useNullAsDefault: true
  }
}
