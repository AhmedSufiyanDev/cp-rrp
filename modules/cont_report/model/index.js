'use strict'

var bookshelf = require('./../../../bookshelf')
const Content = require('../../content/model/query')
const Label = require('../../label/model/query')
const LabelService = require('../../label_service/model/query')
// create the Article model, it will include all of the attributes of the table.
// the hasTimestamps: true command will automatically populate the created_at and updated_at columns
var ContReport = bookshelf.Model.extend({
  tableName: 'cont_report', 
  hasTimestamps: true,
  content: function () {
    return this.belongsTo(Content, 'content_id')
  },
  label: function () {
    return this.belongsTo(Label, 'label_id')
  },
  label_service: function () {
    return this.belongsTo(LabelService, 'label_id')
  },
})
var Cont_report = bookshelf.Collection.extend({
  model: ContReport,
  hasTimestamps: true
})
//exports.Cont_report=Cont_report;
module.exports = Cont_report;
// module.exports = {
//   Cont_report,
//   ContReport:ContReport
// }
