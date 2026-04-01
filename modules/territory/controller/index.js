const Territory = require('../model')
const Licensed_territory = require('../model/licensed_territory')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let territory = await new Territory(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         territory,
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

const licensed_store = async (req, res) => {
   try {
      const territory = req.body.territories;
      if(territory && territory.length){
         for(let i = 0;i< territory.length;i++){
            await new Licensed_territory({
               label_service_id: req.body.label_service_id,
               territory: territory[i].text,
               region: territory[i].region,
               status:req.body.status
            }).save()
            if(i == territory.length-1)
            return utils.sendJSONresponse(
               res,
               utils.Status.CREATED,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               {},
            )

         } 
   }else
   return utils.sendJSONresponse(
      res,
      utils.Status.NO_CONTENT,
      utils.AppMessages.OPERATION_UNSUCCESSFUL,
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

const territory = async (req, res) => {
   try {
      let territory = await Territory.where('id', req.params.id).get()
      territory = territory.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         territory.length ? territory[0] : {},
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
      let territory = {}
      if (!req.query.search || req.query.search == '')
         territory = await new Territory().orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         territory = await Territory.where((res) =>
            res.where('title', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: territory, pagination: territory.pagination },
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

const licensed_list = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let territory = {}
      if (!req.query.search || req.query.search == '')
         territory = await Licensed_territory.where('label_service_id',req.query.label_service_id)
         .orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else 
         territory = await Licensed_territory.where((res) =>
            res.where('title', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: territory, pagination: territory.pagination },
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

async function licensed_destroy(req, res) {
   try {
      const territory = await new Licensed_territory({ id: req.params.id }).destroy({ hardDelete: true })

      if (!territory)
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
         territory,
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
      let data = await Territory.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((territory) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  territory,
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
      const territory = await new Territory({ id: req.params.id }).destroy({ hardDelete: true })

      if (!territory)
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
         territory,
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
   territory: territory,
   licensed_store: licensed_store,
   licensed_list: licensed_list,
   licensed_destroy: licensed_destroy,
   list: list,
   update: update,
   destroy: destroy,
}
