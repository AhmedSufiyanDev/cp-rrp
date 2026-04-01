const gravatar = require('gravatar')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const utils = require('../../../helper/utils')
const validateRegisterInput = require('../../../validation/register')
const validateLoginInput = require('../../../validation/login')
const validatePasswordInput = require('../../../validation/password')
const { Secret } = require('../../../config')
const User = require('../model/index')
const email = require('../../../helper/email')
//const Wallet = require('../../../modules/wallet/model')
const emailer = require('../../../helper/email')
const Cp = require('../../cp_profile/model')
const uploads = (req, res) => {
   if (req.file)
      res.json({
         imageUrl: `images/uploads/${req.file.filename}`,
      })
   else res.status('409').json('No Files to Upload.')
}

const register = async (req, res) => {
   try {
      const { errors, isValid } = validateRegisterInput(req.body)

      if (!isValid) {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Invalid params',
            errors,
         )
      }
      let user = await User.where('email', req.body.email).get()
      user = user.toJSON()
      if (user.length) {
         errors.email = utils.AppMessages.EMAIL_ALREADY_EXISTS
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.EMAIL_ALREADY_EXISTS,
            errors,
         )
      } else {
         let avatar = req.body.avatar
         if (!req.body.avatar)
            avatar = gravatar.url(req.body.email, {
               s: '200',
               r: 'pg',
               d: 'mm',
            })
         const newUser = {
            email: req.body.email,
            name: req.body.name,
            password: req.body.password,
            role: req.body.role,
            address: req.body.address,
            mobile: req.body.mobile,
            services: req.body.services,
            status: req.body.status ? req.body.status : '1',
            avatar,
         }
         newUser.password = bcrypt.hashSync(newUser.password, 10)
         new User(newUser).save().then((user) => {
            const payload = {
               id: user.attributes.id,
               email: user.attributes.email,
               role: user.attributes.role,
            }
            // email.sendMail(user.attributes.email, 'Welcome', `<div><div>Hi <b>${req.body.name}</b></div><div>The password is : ${req.body.password}</div></div>`)
            jwt.sign(
               payload,
               Secret,
               {
                  expiresIn: 36000000,
               },
               (err, token) => {
                  if (err) {
                     console.error('There is some error in token', err)
                     return utils.sendJSONresponse(
                        res,
                        utils.Status.BAD_REQUEST,
                        'There is some error in token',
                        err,
                     )
                  } else {
                     delete user.attributes.password
                     return utils.sendJSONresponse(
                        res,
                        utils.Status.CREATED,
                        req.body.status
                           ? 'User Added Successfully'
                           : 'Signup Successfully',
                        {
                           token: `Bearer ${token}`,
                           user: user,
                        },
                     )
                  }
               })
         }).catch(err => {
            console.log('error on register', err)
         })
      }
   } catch (error) {
      console.log(error)
      return utils.sendJSONresponse(
         res,
         utils.Status.CONFLICT,
         'Error Occured',
         error,
      )
   }
}
const updatePassword = async (req, res) => {
   try {
      const { errors, isValid } = validatePasswordInput(req.body)

      if (!isValid) {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Invalid params',
            errors,
         )
      }
      const id = req.user.id
      const oldPassword = req.body.oldPassword
      const newPassword = req.body.newPassword

      let user = await User.where('id', id).get()
      user = user.toJSON()
      if (user.length) {
         if (bcrypt.compareSync(oldPassword, user[0].password)) {
            const hash = bcrypt.hashSync(newPassword, 10)
            new User({ id: user[0].id })
               .save(
                  {
                     password: hash,
                  },
                  { update: true, patch: true },
               )
               .then((resp) => {
                  return utils.sendJSONresponse(
                     res,
                     utils.Status.OK,
                     'Password changed successfuly',
                     resp,
                  )
               })
               .catch((err) => {
                  return utils.sendJSONresponse(
                     res,
                     utils.Status.CONFLICT,
                     'Error occured',
                     err,
                  )
               })
         } else {
            errors.oldPassword = utils.AppMessages.INCORRECT_PASSWORD
            return utils.sendJSONresponse(
               res,
               utils.Status.BAD_REQUEST,
               'Incorrect old password',
            )
         }
      }
   } catch (error) {
      console.log(error)
      return utils.sendJSONresponse(
         res,
         utils.Status.CONFLICT,
         'Error occure',
         error,
      )
   }
}

const updateProfile = async (req, res) => {
   try {
      const id = req.user.id
      let user = await User.where('id', id).get()
      user = user.toJSON()
      if (user.length) {
         if (req.body.password && req.body.password != '')
            req.body.password = bcrypt.hashSync(req.body.password, 10)
         else delete req.body.password //= user[0].password
         new User({ id: user[0].id })
            .save(req.body, { update: true, patch: true })
            .then((resp) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  'Updated successfully',
                  resp,
               )
            })
            .catch((err) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.CONFLICT,
                  'Error occure',
                  err,
               )
            })
      }
   } catch (error) {
      console.log(error)
      return utils.sendJSONresponse(
         res,
         utils.Status.CONFLICT,
         'Error occure',
         error,
      )
   }
}

const login = async (req, res) => {
   try {
      const { errors, isValid } = validateLoginInput(req.body);
      if (!isValid)
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Invalid params',
            errors,
         )

      const email = req.body.email.trim();
      const password = req.body.password.trim();
      console.log('email    ', email);
      let user = await User.where('email', email).get()
      user = user.toJSON()
      //console.log('user    ',user);
      console.log('user.length    ', user.length);
      if (!user.length) {
         errors.password = utils.AppMessages.INCORRECT_CREDENTIAL
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            errors.password,
            errors,
         )
      }
      if (user[0].status == 0 || user[0].status == null)
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Your account is  inactive. Please contact your administrator',
            errors,
         )
      else if (user[0].role == 3 && (user[0].services == '' || user[0].services == null || !user[0].services))
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'You have no services assigned. Please contact your administrator',
            errors,
         )
      let cp = await Cp.where('user_id', user[0].id).get()
      cp = cp.toJSON()
      console.log('cp ', cp);
      if (!bcrypt.compareSync(password, user[0].password)) {
         errors.password = utils.AppMessages.INCORRECT_CREDENTIAL
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            errors.password,
            errors,
         )
      }

      const payload = {
         id: user[0].id,
         role: user[0].role,
         email: user[0].email,
      }
      jwt.sign(
         payload,
         Secret, { expiresIn: 36000000, },
         (err, token) => {
            if (err)
               return utils.sendJSONresponse(
                  res,
                  utils.Status.BAD_REQUEST,
                  'There is some error in token',
                  errors,
               )

            delete user[0].password;
            console.log('logged In...');
            utils.sendJSONresponse(
               res,
               utils.Status.OK,
               'Login successfully',
               {
                  token: `Bearer ${token}`,
                  user: user[0],
                  cp: cp[0],
               },
            )
         },
      )
   } catch (error) {
      console.log('login error ', error)
      return utils.sendJSONresponse(
         res,
         utils.Status.CONFLICT,
         'Error occure',
         error,
      )
   }
}
const me = async (req, res) => {
   try {
      let user = await User.where('id', req.user.id).get()
      user = user.toJSON()
      if (user.length) {
         delete user[0].password
         return utils.sendJSONresponse(res, utils.Status.OK, 'ok', user[0])
      } else
         return utils.sendJSONresponse(res, utils.Status.OK, 'token expire', {})
   } catch (error) {
      console.log(error)
      return utils.sendJSONresponse(
         res,
         utils.Status.CONFLICT,
         'Error occured',
         error,
      )
   }
}
async function users(req, res) {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let query = {}
      if (req.query.role) query.role = req.query.role
      if (req.query.search) query.search = req.query.search

      User.where('role', '=', query.role)
         .where((res) => {
            if (query.search) {
               res.where(
                  'name',
                  'like', //.where('role', '=', query.role)
                  `%${query.search || ''}%`,
               )
                  //whereLike('name', `%${query.search || ''}%`)
                  //whereLike('email', `%${query.search || ''}%`)
                  //.andWhere('name', 'like', `%${query.search || ''}%`)
                  .orWhere('email', 'like', `%${query.search || ''}%`)
                  .orWhere('mobile', 'like', `%${query.search || ''}%`)
                  .orWhere('status', 'like', `%${query.search || ''}%`)
            }
            else if (req.query.status && req.query.status != '') {
               res.where('status', '=', req.query.status)
            }
            // query('where', 'role', '=', query.role)
         })
         .orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize, // Defaults to 10 if not specified
            page: page, // Defaults to 1 if not specified
            //  withRelated: ['engine'] // Passed to Model#fetchAll
         })
         .then((resp) => {
            return utils.sendJSONresponse(
               res,
               utils.Status.OK,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               { resp: resp, pagination: resp.pagination },
            )
         })
         .catch(User.NotFoundError, () => {
            return utils.sendJSONresponse(
               res,
               utils.Status.OK,
               'No data found',
               [],
            )
         })
         .catch((err) => {
            return utils.sendJSONresponse(
               res,
               utils.Status.CONFLICT,
               'Error occured',
               err,
            )
         })
   } catch (err) {
      console.log(err)
      utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         utils.AppMessages.OPERATION_UNSUCCESSFUL,
         {},
      )
   }
}
function generateKey() {
   var text = ''
   var possible = '1234567890'

   for (var i = 0; i < 4; i++)
      text += possible.charAt(Math.floor(Math.random() * possible.length))
   return text
}
async function forgotPassword(req, res) {
   console.log(
      ' ======================== Forgot Password Request ====================',
   )
   if (req.body.email) {
      let data = await User.where('email', req.body.email).get()
      if (data.models.length) {
         var verificationKey = generateKey()
         data.models[0]
            .save(
               {
                  verificationKey: verificationKey,
               },
               {
                  method: 'update',
                  patch: true,
               },
            )
            .then((updateUser) => {
               //Send Mail;
               emailer.sendMail(
                  data.models[0].attributes.email,
                  'Email Verification',
                  `<html><body><p>verification key : ${verificationKey}</p></body></html>`,
               )
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.VERIFICATION_EMAIL,
                  {},
               )
            })
      } else {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Email not found',
            {},
         )
      }
   }
}

async function changePassword(req, res) {
   console.log(
      '======================== Change Password Requested ====================',
   )
   if (req.body.verificationKey) {
      var verificationKey = req.body.verificationKey,
         email = req.body.email,
         password = req.body.password
      let user = await User.where('email', email)
         .andWhere('verificationKey', verificationKey)
         .get()
      if (user.models.length) {
         const newPassword = bcrypt.hashSync(password, 10)
         user.models[0]
            .save(
               {
                  password: newPassword,
                  verificationKey: null,
               },
               {
                  method: 'update',
                  patch: true,
               },
            )
            .then((up) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.PASSWORD_SUCCESS,
                  up,
               )
            })
            .catch((err) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.CONFLICT,
                  'Error occured',
                  err,
               )
            })
      } else {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            'Verification key or email is incorrect',
            {},
         )
      }
   } else {
      return utils.sendJSONresponse(
         res,
         utils.Status.BAD_REQUEST,
         'Invalid params',
         {},
      )
   }
}
module.exports = {
   uploads: uploads,
   register: register,
   users: users,
   updatePassword: updatePassword,
   forgotPassword: forgotPassword,
   changePassword: changePassword,
   updateProfile: updateProfile,
   login: login,
   me: me,
}
