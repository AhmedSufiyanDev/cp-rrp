const auth = require('../../../middleware/auth')
const controller = require('../controller')
module.exports = (app, version) => {
   let url = version + 'cons_report_data'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/group_list', auth,controller.groupList)
   app.get(url + '/group_list_invoice', auth,controller.groupListInvoice)
    app.get(url + '/label_list_invoice', auth,controller.labelListInvoice)
   app.get(url + '/:id', controller.cons_report) 
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
