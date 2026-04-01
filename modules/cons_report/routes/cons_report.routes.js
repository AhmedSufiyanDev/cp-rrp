const auth = require('../../../middleware/auth')
const controller = require('../controller')
module.exports = (app, version) => {
   let url = version + 'cons_report'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/service_data', auth, controller.service_data)
   app.get(url + '/:id', controller.cons_report)
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
