const auth = require('../../../middleware/auth')
const controller = require('../controller')
const fs = require("fs");
var multer = require('multer');

var storage = multer.diskStorage({
   destination: (req, file, cb) => {
      let dir = '';
      if(file.fieldname == 'file')
         dir = 'public/invoice';
      else 
         dir = 'public/invoice/deposit slip'
      
      fs.mkdirSync(dir, { recursive: true })
      cb(null, dir)
   },
   filename: (req, file, cb) => {
      cb(null, Date.now() + '-' + file.originalname)
   },
})
const upload = multer({ storage })
module.exports = (app, version) => {
   let url = version + 'invoice'
   console.log(url)
   app.post(url + '/store', controller.store)
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/:id', controller.invoice)
   app.patch(url + '/:id', auth, upload.fields([
      {name : 'file', maxCount: 1},
      {name : 'deposit_slip', maxCount: 1},
   ]), controller.update)
   app.delete(url + '/:id', auth, controller.destroy)
}
