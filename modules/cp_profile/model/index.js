'use strict'

var bookshelf = require('./../../../bookshelf')
const User = require('../../user/model')
const Reference = require('../../reference/model')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Cp = bookshelf.Model.extend({
  tableName: 'cp_profile',
  hasTimestamps: true,
  user : function() {
    return this.belongsTo(User,'user_id');
  },
  reference : function() {
    return this.belongsTo(Reference,'reference_id');
  },
  manager : function() {
    return this.belongsTo(User,'manager_id');
  }
})

module.exports = Cp
