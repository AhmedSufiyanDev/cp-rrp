const auth = require('../../../middleware/auth')
const isAdmin = require('../../../middleware/admin')
const controller = require('../controller')
const passport = require('passport')
const multer = require('multer')

// Middleware to fb login
const login = passport.authenticate(
   ['facebook-token', { scope: ['public_profile', 'email'] }],
   {
      session: false,
   },
)

// Multer upload
var storage = multer.diskStorage({
   destination: (req, file, cb) => {
      cb(null, 'public/images/uploads')
   },
   filename: (req, file, cb) => {
      cb(null, Date.now() + '-' + file.originalname)
   },
})
const upload = multer({ storage })

module.exports = (app, version) => {
   let url = version + 'auth'
   console.log(url)
   app.get(url + '/upload', auth, upload.single('image'), controller.uploads)
   app.get(url + '/users', auth, controller.users)
   app.post(url + '/register', controller.register)
   app.post(url + '/updatePassword', auth, controller.updatePassword)
   app.post(url + '/forget-password', controller.forgotPassword)
   app.post(url + '/change-password',controller.changePassword)
   app.post(version + 'updateProfile', auth, controller.updateProfile)
   app.post(url + '/login', controller.login)
   app.get(
      url + '/me',
      auth,
     // passport.authenticate('jwt', { session: false }),
      controller.me,
   )
}
