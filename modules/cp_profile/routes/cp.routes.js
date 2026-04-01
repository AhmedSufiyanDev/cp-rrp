const auth = require('../../../middleware/auth')
const controller = require('../controller')
var multer = require('multer')()
module.exports = (app, version) => {
   let url = version + 'cp'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', controller.list)
   app.get(url + '/:id', controller.cp_profile)
   app.patch(url + '/:id', controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
