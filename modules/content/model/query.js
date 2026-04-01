'use strict'

var bookshelf = require('./../../../bookshelf')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Content = bookshelf.Model.extend({
   tableName: 'content',
   idAttribute: 'content_id',
   hasTimestamps: true,
})
module.exports = Content
