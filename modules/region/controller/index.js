const Region = require('../model')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let region = await new Region(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         region,
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

const region = async (req, res) => {
   try {
      let region = await Region.where('id', req.params.id).get()
      region = region.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         region.length ? region[0] : {},
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
const list = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let region = {}
      if (!req.query.search || req.query.search == '')
         region = await new Region().orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         region = await Region.where((res) =>
            res.where('title', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: region, pagination: region.pagination },
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

const update = async (req, res) => {
   try {
      let data = await Region.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((region) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  region,
               )
            })
            .catch((err) => {
               return utils.sendJSONresponse(
                  res,
                  err.message == 'EmptyResponse'
                     ? utils.Status.OK
                     : utils.Status.INTERNAL_SERVER_ERROR,
                  err.message == 'EmptyResponse'
                     ? utils.AppMessages.DATA_NOT_FOUND
                     : err.message,
                  {},
               )
            })
      } else
         return utils.sendJSONresponse(
            res,
            utils.Status.INTERNAL_SERVER_ERROR,
            err.message,
            {},
         )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
async function destroy(req, res) {
   try {
      const region = await new Region({ id: req.params.id }).destroy()

      if (!region)
         return utils.sendJSONresponse(
            res,
            utils.Status.NOT_FOUND,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
         )

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         region,
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}
module.exports = {
   store: store,
   region: region,
   list: list,
   update: update,
   destroy: destroy,
}
