const Service = require('../model')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let service = await new Service(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         service,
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

const service = async (req, res) => {
   try {
      let service = await Service.where('id', req.params.id).get()
      service = service.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         service.length ? service[0] : {},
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
      let service = {}
      if (!req.query.search || req.query.search == '')
         service = await new Service().orderBy('id', 'ASC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         service = await Service.where((res) =>
            res.where('title', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'ASC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: service, pagination: service.pagination },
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
      let data = await Service.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((service) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  service,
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
            utils.Status.OK,
            utils.AppMessages.DATA_NOT_FOUND,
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
      const service = await new Service({ id: req.params.id }).destroy()

      if (!service)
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
         service,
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
   service: service,
   list: list,
   update: update,
   destroy: destroy,
}
