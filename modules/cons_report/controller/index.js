const Cons_report = require('../model')
const utils = require('../../../helper/utils')
const store = async (req, res) => {
   try {
      let cons_report = await new Cons_report(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cons_report,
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

const cons_report = async (req, res) => {
   try {
      let cons_report = await Cons_report.where('id', req.params.id).get()
      cons_report = cons_report.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cons_report.length ? cons_report[0] : {},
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

const service_data = async (req, res) => {
   try { 
      let cons_report = await Cons_report.where('service_id','=',req.query.service_id)
      .orderBy('date', 'DESC').fetchAll();
      cons_report= cons_report.toJSON();
      let newData = {}; 
      let dateIs="",month="",year="";
      for (const [key, value] of Object.entries( cons_report )) {
         month=new Date(value.date).getMonth();
         year=new Date(value.date).getFullYear();
         dateIs=month+"-"+year;
         newData[dateIs]={shareable_revenue:value.shareable_revenue,total_stream:value.total_stream,total_duration:value.total_duration}; 
      }
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         {resp:newData},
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
      let cons_report = {};
      let pagination = {};
      if (req.query.status && req.query.status != '') {
         cons_report = await Cons_report.where('service_id','=',req.query.service_id).andWhere('status','=',req.query.status).orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
         })
      } else {   
         cons_report = await Cons_report
         .where(
            'service_id',
            '=',
            req.query.service_id)
            .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
         })
      }
      pagination = cons_report.pagination
      cons_report = cons_report.toJSON();

      for (let i = 0; i < cons_report.length; i++) {
         cons_report[i]['avg_cost'] = null;
         if (req.query.service_id == 6) 
            cons_report[i]['avg_cost'] = cons_report[i]['shareable_revenue'] / cons_report[i]['total_stream'];
         else
            cons_report[i]['avg_cost'] = cons_report[i]['shareable_revenue'] / cons_report[i]['total_duration'];

         cons_report[i]['avg_cost'] = cons_report[i]['avg_cost'].toFixed(2);
      }
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: cons_report, pagination: pagination },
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
      let data = await Cons_report.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((cons_report) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  cons_report,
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
      const cons_report = await new Cons_report({ id: req.params.id }).destroy()

      if (!cons_report)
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
         cons_report,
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
   cons_report: cons_report,
   service_data: service_data,
   list: list,
   update: update,
   destroy: destroy,
}
