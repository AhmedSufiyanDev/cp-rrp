const Parent_label = require('../model')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let parent_label = await new Parent_label(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         parent_label,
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

const parent_label = async (req, res) => {
   try {
      let parent_label = await Parent_label.where('id', req.params.id).get()
      parent_label = parent_label.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         parent_label.length ? parent_label[0] : {},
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
      let parent_label = {}
      if (!req.query.search || req.query.search == '')
         parent_label = await new Parent_label().orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         parent_label = await Parent_label.where((res) =>
            res.where('title', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: parent_label, pagination: parent_label.pagination },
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
      let data = await Parent_label.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((parent_label) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  parent_label,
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
      const parent_label = await new Parent_label({ id: req.params.id }).destroy()

      if (!parent_label)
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
         parent_label,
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
   parent_label: parent_label,
   list: list,
   update: update,
   destroy: destroy,
}
