'use strict'

const Territory = require('./index');
var bookshelf = require('./../../../bookshelf')

// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var L_Territory = bookshelf.Model.extend({
  tableName: 'licensed_territory',
  hasTimestamps: true,
  territory : function() {
    return this.belongsTo(Territory,'territory_id');
  },
})

module.exports = L_Territory