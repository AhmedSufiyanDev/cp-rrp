'use strict'

var bookshelf = require('./../../../bookshelf')
const LabelService = require('../../label_service/model/query')

// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var Label = bookshelf.Model.extend({
  tableName: 'label',
  idAttribute: 'label_id',
  hasTimestamps: true,
  orderBy: function (column, order) {
    return this.query(function (qb) {
        qb.orderBy(column, order);
    });
  },
  label_service: function () {
    return this.belongsTo(LabelService, 'label_id')
  },
})


var LabelStore = bookshelf.Model.extend({
  tableName: 'label',
  hasTimestamps: true
})

exports.Label = Label
exports.LabelStore = LabelStore