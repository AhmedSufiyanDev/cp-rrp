'use strict'

const winston = require('winston')
const utils = require('../helper/utils')

module.exports = function (err, req, res, next) {
   winston.error(err.message, err)
   let message = 'Something failed.'
   // error
   // warn
   // info
   // verbose
   // debug
   // silly
   if (err) {
      if (err.name === 'ValidationError') {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            err.errors[Object.keys(err.errors)[0]].message,
            err,
         )
      }
      if (err.name === 'APIError') {
         return utils.sendJSONresponse(res, err.status, err.message, err)
      }
      if (err.name === 'InternalOAuthError')
         return utils.sendJSONresponse(res, 400, err.message, err)
   }

   return utils.sendJSONresponse(
      res,
      utils.Status.INTERNAL_SERVER_ERROR,
      message,
      err,
   )
}
