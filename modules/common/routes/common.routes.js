const controller = require('../controller'),
   auth = require('../../../middleware/auth'),
   multer = require('multer')
var storage = multer.diskStorage({
   destination: (req, file, cb) => {
      cb(null, 'public/file')
   },
   filename: (req, file, cb) => {
      cb(null, Date.now() + '-' + file.originalname)
   },
})
const upload = multer({ storage })

module.exports = (app, version) => {
   let url = version + 'common'
   app.post(
      url + '/upload-file',
      auth,
      upload.single('file'),
      controller.uploadAll,
   )
   app.post(
      url + '/upload-file-con',
      auth,
      upload.single('file'),
      controller.uploadAllCon,
   )
   app.post(url + '/upload-cp', auth, controller.uploadCp)
   app.post(url + '/upload-label', auth, controller.uploadLabel)
   app.post(url + '/upload-content', auth, controller.uploadContent)
   app.post(url + '/report-log', auth, controller.reportLogs)
   //app.post(url + '/online', auth, controller.online)
   //app.post(url + '/chat', auth, controller.chat)
}
