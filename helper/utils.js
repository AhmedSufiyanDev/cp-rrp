// Created by atiq on 11/11/2020.
'use strict'

let _ = require('lodash')
const path = require('path')

module.exports.AppMessages = {
   INCORRECT_CREDENTIAL: 'Invalid email or password.',
   INCORRECT_USERNAME: 'Incorrect email.',
   INCORRECT_EMAIL: 'Incorrect email.',
   INCORRECT_PASSWORD: 'Incorrect password.',
   ALREADY_EXISTS: 'Already Exists.',
   EMAIL_ALREADY_EXISTS: 'email already exists.',
   DOES_NOT_EXISTS: 'Does Not Exists.',
   USER_NOT_FOUND: 'User Not Found.',
   DATA_NOT_FOUND: 'No Data Found.',
   OPERATION_UNSUCCESSFUL: 'Operation Unsuccessful.',
   OPERATION_SUCCESSFUL: 'Operation Successful.',
   VERIFICATION_EMAIL:'Your verification key has been sent to your email',
   PARAMS_MISSING: 'Params are missing.',
   IS_REQUIRED: 'is required',
   IS_NOT_VALID: 'is not valid',
   IN_FUTURE: 'should be in future',
   PASSWORD_SUCCESS:'Password changed successfully',
   VERIFICATION_KEY:'Your verification key is incorrect',

}

module.exports.Status = {
   OK: 200,
   CREATED: 201,
   NO_CONTENT: 204,
   BAD_REQUEST: 400,
   UNAUTHORIZED: 401,
   FORBIDDEN: 403,
   NOT_FOUND: 404,
   METHOD_NOT_ALLOWED: 405,
   CONFLICT: 409,
   INTERNAL_SERVER_ERROR: 500,
   DEMO: 422,
}

module.exports.Regx = {
   isAlphaOrSpace: /^[a-zA-Z]+(\s[a-zA-Z]+){0,}$/,
   isAlphanumericOrDotOrSpace: /^[a-zA-Z]+(\s[a-zA-Z0-9.]+){0,}$/,
}

module.exports.sendJSONresponse = (res, status, message, content) => {
   res.status(status)
   if (
      status === module.exports.Status.OK ||
      status === module.exports.Status.CREATED ||
      status === module.exports.Status.NO_CONTENT
   )
      res.json({
         statusCode: status,
         message: message,
         data: content,
      })
   else
      res.json({
         statusCode: status,
         message: message,
         data: content,
      })
}

module.exports.absolutePath = (relativePath) => {
   if (_.isEmpty(relativePath)) return
   // return `${config.get('baseUrl')}/${path.normalize(relativePath).replace(/\\/g, "/")}`;
}
