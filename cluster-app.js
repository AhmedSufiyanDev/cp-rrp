const express = require('express')
const passport = require('passport')

const app = express()
const cluster = require('cluster')
const totalCPUs = require('os').cpus().length

if (cluster.isMaster) {
   console.log(`Number of CPUs is ${totalCPUs}`)
   console.log(`Master ${process.pid} is running`)

   // Fork workers.
   for (let i = 0; i < totalCPUs; i++) {
      cluster.fork()
   }

   cluster.on('exit', (worker, code, signal) => {
      console.log(`worker ${worker.process.pid} died`)
      console.log("Let's fork another worker!")
      cluster.fork()
   })
} else {
   console.log(`Worker ${process.pid} started`)

   app.use(express.static('public'))
   app.use(passport.initialize())
   passport.serializeUser(function (user, cb) {
      cb(null, user)
   })

   passport.deserializeUser(function (obj, cb) {
      cb(null, obj)
   })

   require('./middleware/helmet')(app)
   require('./middleware/cors')(app)
   //require('./startup/db')()
   let Bookshelf = require('./bookshelf')
   require('./helper/email')
   require('./startup/logging')()
   require('./startup/routes')(app)
   require('./startup/redisCaching')
   require('./passport')(passport)
   app.get('/', function (req, res) {
      res.send('Micro-services')
   })

   const PORT = process.env.PORT || 5500

   app.listen(PORT, () => {
      console.log(`Server is running on PORT ${PORT}`)
   })
   // let DB = 'revenue_platform_v'
   // // ensuring db connection and starting server
   // //Bookshelf.knex.raw(`USE \`${process.env.DB}\` `) // this way we can be sure the db is really connected revenue_platform
   // Bookshelf.knex
   //    .raw(`USE \`${DB}\` `) // this way we can be sure the db is really connected
   //    .then((resp) => {
   //       // start the server if only db connection is succesfull
   //       console.log('Db2 is connected successfully',DB)
   //    })
   //    .catch((err) => {
   //       // console.log(err); // uncomment it to see the actual error
   //       console.log('Unable to connect to the database; shutting down server')
   //       process.exit()
   //    })
}
