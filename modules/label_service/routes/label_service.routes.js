const auth = require('../../../middleware/auth')
const controller = require('../controller')
var multer = require('multer')()
module.exports = (app, version) => {
   let url = version + 'label_service'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/:id', controller.label_service)
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
