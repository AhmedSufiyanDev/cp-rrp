module.exports = {
   development: {
      debug: false,
      client: 'mysql',
      connection: {
         host: '127.0.0.1',
         user: 'root',
         password: '',
         database: 'revenue_platform',
         // host:  '195.201.61.53',
         // user: 'froebels',
         // password: 'IcelanD@621',
         // database: 'revenue_platform_v',
         charset: 'utf8',
         timezone: "UTC" 
      },
      // pool: {
      //    min: 0,
      //    max: 20,
      //    // createTimeoutMillis: 3000,
      //    // acquireTimeoutMillis: 30000,
      //    // idleTimeoutMillis: 30000,
      //    // reapIntervalMillis: 1000,
      //    // createRetryIntervalMillis: 100,
      //    propagateCreateError: false // <- default is true, set to false
      // },
      acquireConnectionTimeout: 60 * 10000,
      migrations: {
         tableName: 'knex_migrations',
      },
   },
   production: {
      debug: false,
      client: 'mysql',
      connection: {
         host:  '127.0.0.1',//'195.201.61.53', //' 127.0.0.1',
         port : '6446',
         user: 'revenue_platform',
         password: 'IcelanD@621',
         database: 'revenue_platform',
         charset: 'utf8',
         timezone: "UTC" 
      },
      pool: {
         min: 0,
         max: 30,
       //  acquireTimeoutMillis: 2 * 60 * 1000,
         propagateCreateError: false, // <- default is true, set to false
      },
      acquireConnectionTimeout: 60 * 10000,
      migrations: {
         tableName: 'knex_migrations',
      },
   },
}
