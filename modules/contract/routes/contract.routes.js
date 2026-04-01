const auth = require('../../../middleware/auth')
const controller = require('../controller')
const multer = require('multer')
const fs = require('fs');
var storage = multer.diskStorage({
   destination: (req, file, cb) => {
      let dir = 'public/contract/'+req.params.id;
      fs.mkdirSync(dir, { recursive: true })
      cb(null, dir)
   },
   filename: (req, file, cb) => {
      cb(null, Date.now() + '-' + req.params.id + '_' + file.originalname )
   },
})
const upload = multer({ storage })
module.exports = (app, version) => {
   let url = version + 'contract'
   console.log(url)
   app.post(
      url + '/store/:id',
      auth,
      upload.fields([
         {name : 'cont_sig_doc', maxCount: 1},
         {name : 'rights_letter_doc', maxCount: 1}
      ]),
      controller.store
   )
   app.get(url + '/list', auth, controller.list)
   app.get(url + '/:id', controller.contract)
   app.get(url + '/cp/:id', controller.contract_by_cp)
   app.patch(
      url + '/:id',
      auth,
      upload.fields([
         {name : 'cont_sig_doc', maxCount: 1},
         {name : 'rights_letter_doc', maxCount: 1}
      ]), 
      controller.update
   )
   app.delete(url + '/:id', auth, controller.destroy)
}
