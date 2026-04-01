const utils = require('../../../helper/utils'),
      redisCache = require('../../../startup/redisCaching');
const { setData_Redis } = require('../../../startup/redisCaching');
const Cons_report = require('../../cons_report_data/model');
const {Label,LabelStore} = require('../model');
const LabelService = require('../../label_service/model');
const Cp = require('../../cp_profile/model'); 
const validateLabelInput = require('../../../validation/label');
const { log } = require('winston');

const store = async (req, res) => {
   try {
      const { errors, isValid } =await validateLabelInput(req.body); 
      if (!isValid)
         return utils.sendJSONresponse( res, utils.Status.BAD_REQUEST, 'Invalid params', errors, );
      
      let labelData=req.body;  
     
      let lastLabelData =  await new Label().orderBy('id', 'DESC').first(); 
      lastLabelData = lastLabelData.toJSON(); 
      
      let labelIdPart = lastLabelData.label_id.split('-')[1].trim();
      labelIdPart = parseInt(labelIdPart) + 1; 
      let newLabelId = labelIdPart+'-'+labelData.label_category.trim()+labelData.acquisition.trim();
      labelData['label_id']=labelData.cp_id.trim()+'-'+newLabelId; 
      
      if(!labelData.cp_name){
         let cpData = await Cp.where('cp_id', labelData.cp_id.trim()).first(); 
         cpData = cpData.toJSON(); 
         labelData['cp_name']=cpData.cp_name;
      }
       
      let isExist = await Label.where('label_id', labelData.label_id).count();
      if(isExist>0)
         return utils.sendJSONresponse( res, utils.Status.BAD_REQUEST, 'Invalid params', {'label_id':"Label Id should be unique"})
       
      let label = await new LabelStore(labelData).save(); 
      setData_Redis("label:"+labelData.label_id,label)
      /**
       * Create label service
      */
      let labelServData={};
      labelServData['service_id']=6;
      labelServData['label_id']=labelData.label_id;
      labelServData['title']=labelData.title; 
      await new LabelService(labelServData).save();
      return utils.sendJSONresponse(
         res,
         utils.Status.CREATED,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         label,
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

const label = async (req, res) => {
   try {
      let label = await Label.where('id', req.params.id).get()
      label = label.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         label.length ? label[0] : {},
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
      let pageSize = req.query.pageSize ? req.query.pageSize : 10;
      let page = req.query.page ? req.query.page : 1;
      let label = {};
      // if(req.headers.user && req.user.role==1)
      //    req.headers['user']=null; // show all listings if loggedin user is admin
      
      if ((!req.query.search || req.query.search == '') && (!req.query.status || req.query.status == '')){
         if(req.headers.user)
            label = await Label.where('cp_id',req.headers.user).andWhere('status',1).orderBy('id', 'DESC').fetchPage({
               pageSize: pageSize,
               page: page,
               withRelated: ['label_service']
            }) 
         else
            label = await new Label().orderBy('id', 'DESC').fetchPage({
               pageSize: pageSize,
               page: page,
               withRelated: ['label_service']
            })
      }
      else if (req.query.status && req.query.status != '' && req.query.search == ''){
         label = await Label.where((resp) =>{
            resp.where('status','=',req.query.status),req.headers.user && resp.where('cp_id',req.headers.user)
         }).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['label_service']
         })
      }
      else {
         label = await Label.where((resp) =>{
            resp.where('title', 'like', `%${req.query.search || ''}%`),req.headers.user && resp.where('cp_id',req.headers.user).andWhere('status', 1)
         }).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['label_service']
         })
      }

      return utils.sendJSONresponse(
         res,utils.Status.OK,utils.AppMessages.OPERATION_SUCCESSFUL,{ resp: label, pagination: label.pagination }
      )
   } 
   catch (err) {
      return utils.sendJSONresponse(res,utils.Status.INTERNAL_SERVER_ERROR,err.message,{})
   }
}

const list_by_parent = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let label = {}
      if (!req.query.search || req.query.search == '')
         label = await Label.where(
            'parent_label_id',
            '=',
            req.query.parent_label_id,
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         label = await Label.where(
            (res) => res.where('title', 'like', `%${req.query.search || ''}%`),
            res.where('parent_label_id', '=', req.query.parent_label_id),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: label, pagination: label.pagination },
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
      let date_start = ""
      let date_end = ""; 
      let data = await Label.where('label_id', req.params.id).get();
   
      let method = {
         method: 'update',
         patch: true,
      }
      if(req.body.start_date_revenue){
         date_start = req.body.start_date_revenue
         date_end = req.body.end_date_revenue
         delete req.body.start_date_revenue
         delete req.body.end_date_revenue
      }

      if (data.models.length) {
         if(req.params.id != req.body.label_id) {
            method = { method: 'insert' };
            data.models[0] = new Label;
         }
         data.models[0]
         .save(req.body, method)
         .then((label) => {
            label = label.toJSON();
            if(label.label_id){
               setData_Redis("label:"+label.label_id,label)
            }
            if(date_start != '') { 
                  Cons_report.query().where("label_id", req.params.id)
                  .andWhere('date', '>=', date_start)
                  .andWhere('date', '<',  date_end)
                  .update(
                     { label_id: req.body.label_id, cp_id: req.body.cp_id ,label_name:req.body.title,parent_label_name:req.body.cp_name },
                     { method: 'update', patch: true }
                  ).then(res=>{}).catch(res=>console.log("error",res))
            }

            return utils.sendJSONresponse(
               res,
               utils.Status.OK,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               label,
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
            "no data found",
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
      const label = await new Label({ id: req.params.id }).destroy()

      if (!label)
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
         label,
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
   label: label,
   list: list,
   list_by_parent: list_by_parent,
   update: update,
   destroy: destroy,
}
