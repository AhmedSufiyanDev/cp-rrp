'use strict'

var bookshelf = require('./../../../bookshelf')

// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Service = bookshelf.Model.extend({
  tableName: 'service',
  hasTimestamps: true
})

module.exports = Service