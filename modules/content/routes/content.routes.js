const auth = require('../../../middleware/auth')
const controller = require('../controller')
module.exports = (app, version) => {
   let url = version + 'content'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/list_by_category', auth, controller.list_by_category)
   app.get(url + '/list_by_subcategory', auth, controller.list_by_subcategory)
   app.get(url + '/:id', controller.content)
   app.patch(url + '/:id', auth, controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
