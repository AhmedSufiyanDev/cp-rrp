'use strict'

var bookshelf = require('./../../../bookshelf')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns

var Cons_report_data = bookshelf.Model.extend({
  tableName: 'content',
  hasTimestamps: true
})
var Content = bookshelf.Collection.extend({
  model: Cons_report_data,
  hasTimestamps: true
})

module.exports = Content
