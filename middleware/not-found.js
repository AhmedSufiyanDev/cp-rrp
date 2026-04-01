// Created by atiq on 11/11/2020.
'use strict'

const utils = require('../helper/utils')
const { APIError } = require('./api-error')

module.exports = function (req, res, next) {
   throw new APIError('URL Not Found', utils.Status.NOT_FOUND)
}
