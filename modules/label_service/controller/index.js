const Label_Service = require('../model')
const Licensed_territory = require('../../territory/model/licensed_territory')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let find = await Label_Service.where('label_id', req.body.label_id)
      .where('service_id', req.body.service_id)
      .count();
      if (find > 0)
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.ALREADY_EXISTS,
            {label_service: "Label Service Already Exists"},
         )
      else{
         let label_service = await new Label_Service(req.body).save()
         return utils.sendJSONresponse(
            res,
            utils.Status.CREATED,
            utils.AppMessages.OPERATION_SUCCESSFUL,
            label_service,
         )
      }
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

const label_service = async (req, res) => {
   try {
      let label_service = await Label_Service.where('id', req.params.id).get()
      label_service = label_service.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         label_service.length ? label_service[0] : {},
      )
   } catch (err) {
      return utils.sendJSONresponse(
         res,
         err.message == 'EmptyResponse'
            ? utils.Status.OK
            : utils.Status.INTERNAL_SERVER_ERROR,
         err.message == 'EmptyResponse'
            ? utils.AppMessages.DATA_NOT_FOUND
            : err.message,
         [],
      )
   }
}
const list = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let label_service = {}
      let pagination = {};
      let territory = {};
      if(req.query.label_id){
         label_service = await Label_Service.where('label_id', req.query.label_id)
         .orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['service'],
         })
      }
      else if(req.query.status && req.query.status != '' && req.query.search == '') {
         label_service = await Label_Service.where('status','=',req.query.status)
         .where('service_id', req.query.service_id)
         .orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['service', 'label'],
         })
      }
      else if (req.query.search && req.query.search != '') {
         label_service = await Label_Service.where('title', 'like', `%${req.query.search || ''}%`)
         .where('service_id', req.query.service_id)
         .orWhere('label_id', 'like', `%${req.query.search || ''}%`)
         .orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['service', 'label'],
         })
      }
      else{
         let query;
         if (req.query.service_id) query = {service_id: req.query.service_id};
         else query = {};
         label_service = await Label_Service.where(query)
         .orderBy('id', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['service','label'],
         })
      }
      pagination = label_service.pagination;
      label_service = label_service.toJSON()

      territory = await Licensed_territory.orderBy('id', 'DESC').fetchAll();
      territory = territory.toJSON();
      for (let i = 0; i < label_service.length; i++) {
         label_service[i]['territory'] = [];
         label_service[i]['region'] = '';
         label_service[i]['hover'] = '';
         territory.forEach(element => {
            if (label_service[i].id == element.label_service_id)
               label_service[i]['territory'].push(element);
         });

         if (label_service[i]['territory'].length) {

            if (label_service[i]['territory'].length > 1) {
               label_service[i]['territory'].forEach(e => {
                  if (e && e.region) {
                     label_service[i]['region'] += e.region.charAt(0)+', ';
                     label_service[i]['hover'] += e.region.toUpperCase()+', ';
                  }
               });
               label_service[i]['region'] = label_service[i]['region'].replace(/[, ]+$/, "").trim();     
               label_service[i]['hover'] = label_service[i]['hover'].replace(/[, ]+$/, "").trim();     
            }
            else label_service[i]['region'] = label_service[i]['territory'][0].region;

            if (label_service[i]['region'] == undefined || label_service[i]['region'] == null || label_service[i]['region'] == '') label_service[i]['region'] = '--'
         }
      }

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: label_service, pagination: pagination },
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
      let data = await Label_Service.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((label_service) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  label_service,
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
      const label_service = await new Label_Service({ id: req.params.id }).destroy()

      if (!label_service)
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
         label_service,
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
   label_service: label_service,
   list: list,
   update: update,
   destroy: destroy,
}
