'use strict'

var bookshelf = require('./../../../bookshelf')
const {Label} = require('../../label/model') 
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Content = bookshelf.Model.extend({
   tableName: 'content',
   hasTimestamps: true,
   label: function () {
      return this.belongsTo(Label, 'label_id')
   }
})


module.exports = Content
