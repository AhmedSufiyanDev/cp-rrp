const Cons_report = require('../../cons_report/model');
const utils = require('../../../helper/utils');
const Cont_report = require('../model');
const _ = require('lodash');

var bookshelf = require('./../../../bookshelf');

const rbtArray = [7,8,9,10];
const store = async (req, res) => {
   try {
      let cont_report = await new Cont_report(req.body).save()
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cont_report,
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

const cont_report = async (req, res) => {
   try {
      let cont_report = await Cont_report.where('id', req.params.id).get()
      cont_report = cont_report.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cont_report.length ? cont_report[0] : {},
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
      // let cons_report = await Cons_report.where('service_id','=',req.query.service_id)
      // .orderBy('date', 'DESC').get();
      // cons_report= cons_report.toJSON();
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let serviceId = req.query.service_id;
      let cont_report = {},pagination = {}; 
      let unQualified = 0,qualified = 0,sum  = 0,MG = 0,i=0,nMG = 0;
      let newContArr=[];
      let checkLabelStatus=false,isCpId=false,isServiceId=false,isDates=false;
      if (!req.query.start_date || req.query.start_date == ''){
         if (req.headers.user){
            isCpId=true;
            isServiceId=true;
            isDates=false;
            checkLabelStatus=true; 
            // cont_report = await Cont_report
            // .where('cp_id', req.headers.user)
            // .where('service_id',req.query.service_id)
            // .orderBy('date', 'DESC')
            // .fetchPage({
            //    pageSize: pageSize,
            //    page: page,
            //    withRelated: ['content','label','label_service']
            // }); 
            
            // cont_report = _.remove(cont_report, function(item) {
            //    if(item.label.status != 0){
            //       return item
            //    }
            // });
         }
         else {
            isCpId=false;
            isServiceId=true;
            isDates=false;
            checkLabelStatus=false; 

            // cont_report = await Cont_report.where('service_id',req.query.service_id)
            // .orderBy('date', 'DESC')
            // .fetchPage({
            //    pageSize: pageSize,
            //    page: page,
            //    withRelated: ['content','label','label_service']
            // }); 
         }
            
         if(req.query.service_id = 6){
            if(req.headers.user){ 
                  qualified  = await Cont_report
                  .where('service_id',req.query.service_id) 
                  .where('cp_id',req.headers.user)
                  .whereNot('label_name','UNQUALIFIED')
                  .query()
                  .sum('streams')
                  .sum('duration') 
            } 
            else  { 
               qualified  = await Cont_report
               .where('service_id',req.query.service_id)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('streams')
               .sum('duration') 
            }
         }
      } 
      else{
         if (req.headers.user){
            isCpId=true;
            isServiceId=true;
            isDates=true;
            checkLabelStatus=true; 

            // cont_report = await Cont_report
            // .where('cp_id', req.headers.user)
            // .where('service_id',req.query.service_id)
            // .where('date', '>=', req.query.start_date)//req.query.start_date)
            // .where('date', '<',  req.query.end_date)//req.query.end_date), //'2021-07-26T00:00:000Z'
            // .orderBy('date', 'DESC')
            // .fetchPage({
            //    pageSize: pageSize,
            //    page: page,
            //    withRelated: ['content','label','label_service'] 
            // }); 
            // checkLabelStatus=true;
            // cont_report = _.remove(cont_report, function(item) {
            //    if(item.label.status != 0){
            //       return item
            //    }
            // });
         }
         else{
            isCpId=false;
            isServiceId=true;
            isDates=true;
            checkLabelStatus=false; 

            // cont_report = await Cont_report
            // .where('service_id',req.query.service_id)
            // .where('date', '>=', req.query.start_date)//req.query.start_date)
            // .where('date', '<',  req.query.end_date)//req.query.end_date), //'2021-07-26T00:00:000Z'
            // .orderBy('date', 'DESC')
            // .fetchPage({
            //    pageSize: pageSize,
            //    page: page,
            //    withRelated: ['content','label','label_service'] 
            // });
            
         }
         if(req.query.service_id = 6){
            if(req.headers.user){ 
               qualified  = await Cont_report
               .where('service_id',req.query.service_id)
               .where('cp_id',req.headers.user) 
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('streams')
               .sum('duration') 
            }
            else { 
               qualified  = await Cont_report
               .where('service_id',req.query.service_id)
               .where('date', '>=', req.query.start_date)
               .where('date', '<',  req.query.end_date)
               .whereNot('label_name','UNQUALIFIED')
               .query()
               .sum('streams')
               .sum('duration') 
            }
         }
      }     
      /** Further optimization is needed */
      if(isCpId && isServiceId && !isDates){
         console.log("In 1");
         cont_report = await Cont_report.where('cp_id', req.headers.user).where('service_id',serviceId)
         .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['content','label','label_service']
         }); 
      }
      else if(!isCpId && isServiceId && !isDates){
         console.log("In 2");
         cont_report = await Cont_report.where('service_id',serviceId)
         .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['content','label','label_service']
         }); 
      }
      else if(isCpId && isServiceId && isDates){
         console.log("In 3");
         cont_report = await Cont_report.where('cp_id', req.headers.user).where('service_id',serviceId)
         .where('date', '>=', req.query.start_date).where('date', '<',  req.query.end_date)
         .orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['content','label','label_service'] 
         }); 
      }
      else if(!isCpId && isServiceId && isDates){
         console.log("In 4");
         cont_report = await Cont_report.where('service_id',req.query.service_id).where('date', '>=', req.query.start_date)
         .where('date', '<',  req.query.end_date).orderBy('date', 'DESC')
         .fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['content','label','label_service'] 
         });
      }

      // console.log(req.query.service_id," cont_report ",cont_report.length);
      pagination = cont_report.pagination;
      cont_report = cont_report.toJSON()
      cont_report = await service_data(cont_report, serviceId);
      i=0;
      newContArr=[];
      for(i;i<cont_report.length;i++){
         cont_report[i]["category"]=cont_report[i].content.category;
         cont_report[i]["type"]=cont_report[i].content.type;
         if(checkLabelStatus){
            if(cont_report[i].label.status != 0)
               newContArr.push(cont_report[i]);
         }
         else{
            newContArr.push(cont_report[i]);
         } 
      }

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: newContArr, pagination: pagination, qualified:qualified },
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

async function service_data(cont_report, serviceId) {
   let cons_report = await Cons_report.where('service_id','=',serviceId)
   .orderBy('date', 'DESC').get();
   cons_report= cons_report.toJSON();
   let consData = {}; 
   let dateIs="",month="",year="";
   for (const [key, value] of Object.entries( cons_report )) {
      month=new Date(value.date).getMonth();
      year=new Date(value.date).getFullYear();
      dateIs=month+"-"+year;
      consData[dateIs]={shareable_revenue:value.shareable_revenue,total_stream:value.total_stream,total_duration:value.total_duration}; 
   }

   let FormatDate = "",m,y;
   for(let i=0;i<cont_report.length;i++){
      m = new Date(cont_report[i]['date']).getMonth();
      y = new Date(cont_report[i]['date']).getFullYear();
      FormatDate = m+'-'+y;

      cont_report[i]['stream_percent'] = (consData[FormatDate] && consData[FormatDate].total_stream != 0) ? (cont_report[i]['streams']*100) / consData[FormatDate].total_stream : 0;
      cont_report[i]['duration_percent'] = (consData[FormatDate] && consData[FormatDate].total_duration != 0) ? (cont_report[i]['duration']*100) / consData[FormatDate].total_duration : 0;

      if(serviceId == 6)
         cont_report[i]['label_gross_revenue'] = (consData[FormatDate] && consData[FormatDate].shareable_revenue != 0) ? (cont_report[i]['stream_percent']*consData[FormatDate].shareable_revenue) / 100 : 0;
      else if(rbtArray.includes(parseInt(serviceId)))
         cont_report[i]['label_gross_revenue'] = (consData[FormatDate] && consData[FormatDate].shareable_revenue != 0) ? (cont_report[i]['streams']*consData[FormatDate].shareable_revenue) : 0;
      else
         cont_report[i]['label_gross_revenue'] = (consData[FormatDate] && consData[FormatDate].shareable_revenue != 0) ? (cont_report[i]['duration_percent']*consData[FormatDate].shareable_revenue) / 100 : 0;
      
      cont_report[i]['label_share'] = (cont_report[i].label_service.label_share*100) + (cont_report[i].label_service.consultant_share*100);
      cont_report[i]['content_revenue'] = (cont_report[i]['label_gross_revenue']) ? ((cont_report[i]['label_share'] / 100) * cont_report[i]['label_gross_revenue']) : 0;
   }
   return cont_report;
}

const update = async (req, res) => {
   try {
      let data = await Cont_report.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((cont_report) => {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  cont_report,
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
      const cont_report = await new Cont_report({ id: req.params.id }).destroy()

      if (!cont_report)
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
         cont_report,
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
   cont_report: cont_report,
   list: list,
   update: update,
   destroy: destroy,
}
