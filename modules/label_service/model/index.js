'use strict'

var bookshelf = require('./../../../bookshelf')
const Service = require('../../service/model')
const {Label} = require('../../label/model')
const Parent_label = require('../../parent_label/model')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Label_Service = bookshelf.Model.extend({
   tableName: 'label_service',
   hasTimestamps: true,
   service: function () {
      return this.belongsTo(Service, 'service_id')
   },
   label: function () {
      return this.belongsTo(Label, 'label_id')
   },
   parent_label: function () {
      return this.belongsTo(Parent_label, 'parent_label_id')
   },
})

module.exports = Label_Service
