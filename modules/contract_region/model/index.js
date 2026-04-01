'use strict'

var bookshelf = require('./../../../bookshelf')
const Region = require('../../region/model')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Contract_Region = bookshelf.Model.extend({
  tableName: 'contract_region',
  hasTimestamps: true,
  region : function() {
    return this.belongsTo(Region,'region_id');
  }
})

module.exports = Contract_Region