'use strict'

var bookshelf = require('./../../../bookshelf')
const CP = require('../../cp_profile/model')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Contract = bookshelf.Model.extend({
  tableName: 'contract',
  hasTimestamps: true,
  cp : function() {
    return this.belongsTo(CP,'cp_profile_id');
  }
})

module.exports = Contract