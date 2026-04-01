'use strict'
let environment="development";  /** development || production  */
let dbConfig=require('./knexfile')[environment];  
// Set up knex using the config file for the environment
var knex = require('knex')(dbConfig);    

// set up bookshelf using the knex setup we created above
var bookshelf = require('bookshelf')(knex)
   
bookshelf.plugin(require('bookshelf-eloquent'));
const DB=dbConfig.connection.database;
console.log('Selected DB ',DB,' with env ',environment);
bookshelf.knex.raw(`USE \`${DB}\` `) // this way we can be sure the db is really connected
.then( resp => {  
    // start the server if only db connection is succesfull
  console.log('Db is connected successfully ',DB);
  require('./startup/db')()
})
.catch( err => { 
    console.log('Unable to connect to the database; shutting down server');
    process.exit();
});
// make sure bookshelf is available when importing this file
module.exports = bookshelf
