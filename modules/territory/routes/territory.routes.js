const auth = require('../../../middleware/auth')
const controller = require('../controller')
module.exports = (app, version) => {
   let url = version + 'territory'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', controller.list)
   app.post(url + '/licensed_store', controller.licensed_store)
   app.get(url + '/licensed_list', controller.licensed_list)
   app.delete(url + '/licensed/:id', auth, controller.licensed_destroy)
   app.get(url + '/:id', controller.territory)
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
