'use strict'

var bookshelf = require('./../../../bookshelf')
const Service = require('../../service/model')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var CP_Service = bookshelf.Model.extend({
  tableName: 'cp_service',
  hasTimestamps: true,
  service : function() {
    return this.belongsTo(Service,'service_id');
  }
})

module.exports = CP_Service