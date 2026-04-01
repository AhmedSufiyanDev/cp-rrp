'use strict'

var bookshelf = require('./../../../bookshelf')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var LabelService = bookshelf.Model.extend({
   tableName: 'label_service',
   idAttribute: 'label_id',
   hasTimestamps: true,
})
module.exports = LabelService
