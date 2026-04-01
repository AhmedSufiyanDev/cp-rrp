const auth = require('../../../middleware/auth')
const controller = require('../controller')
module.exports = (app, version) => {
   let url = version + 'service'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/:id', controller.service)
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
