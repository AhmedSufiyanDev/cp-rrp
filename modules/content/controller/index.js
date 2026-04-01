const Content = require('../model')
const utils = require('../../../helper/utils')
const _ = require('lodash');
const redisCache = require('../../../startup/redisCaching');

const store = async (req, res) => {
   try {
      delete req.body.create;
      let find = await Content.where('old_content_id', req.body.old_content_id).andWhere('service_id', req.body.service_id).count();
      let isContentExist = JSON.parse(await redisCache.getAsyncData_Redis('Content:'+req.body.old_content_id+'-'+req.body.service_id));
      if (find > 0 || isContentExist)
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.ALREADY_EXISTS,
            {message: "Old Content ID Already Exists"}
         )
      else {
         // let content_id =  await new Content().orderBy('id', 'DESC').fetch() /** Logic not used now */
         // content_id = content_id.toJSON()
         // content_id = content_id.content_id.split("-");
         // content_id = content_id[content_id.length-1]
         req.body.content_id = req.body.label_id + "-" + req.body.category_id + "-" +req.body.genre_id + "-" + req.body.old_content_id + "-" + req.body.service_id;
         let content = await new Content(req.body).save()
         redisCache.setData_Redis('Content:'+req.body.old_content_id+'-'+req.body.service_id,content.toJSON());
         return utils.sendJSONresponse(
            res,
            utils.Status.CREATED,
            utils.AppMessages.OPERATION_SUCCESSFUL,
            content,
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

const content = async (req, res) => {
   try {
      let content = await Content.where('id', req.params.id).get()
      content = content.toJSON()
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         content.length ? content[0] : {},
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
      let content = {};
      let pagination = {}
      let contCol = ['id', 'cp_id', 'label_id', 'album', 'album_id', 'artist', 'artist_id', 'category', 'category_id', 'content_id', 'genre', 'genre_id', 'mood', 'mood_id', 'title', 'type', 'singer', 'sub_category', 'sub_category_id', 'old_content_id', 'status', 'service_id'];
      if ((!req.query.search || req.query.search == '') && (!req.query.status || req.query.status == '')) {  
         if (req.headers.user){ /** For CP */
            content = await Content
            .where('cp_id', req.headers.user)
            .where('service_id', req.query.service_id)
            .where('status', 1)
            .orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page, 
               columns: contCol
            }) 
         }
         else if (req.query.cp_id) /** Confirm is it is in use? */
            content = await Content.where((resp) => {
                  resp.where('service_id', req.query.service_id),
                  resp.where('cp_id', req.query.cp_id)
               },
            )
            .orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
               columns: contCol
            })
         else
            content = await Content.where('service_id', req.query.service_id)
            .orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page, 
               columns: contCol
            })
      }
      else if(req.query.status && req.query.status != '' && req.query.search == '') {
         if(req.headers.user){
            content = await Content.where((resp) => {
                  resp.where('service_id', req.query.service_id),
                  resp.where('status', '=', req.query.status),
                  resp.where('cp_id', req.headers.user)
               },
            ).orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
               columns: contCol
            })  
         }
         else
            content = await Content.where((resp) => {
                  resp.where('service_id', req.query.service_id),
                  resp.where('status', '=', req.query.status)
               },
            ).orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
               columns: contCol
            })
      }
      else {
         if(req.headers.user){
            content = await Content.where((resp) => {
                  resp.where('service_id', req.query.service_id),
                  resp.where('title', 'like', `%${req.query.search || ''}%`),
                  resp.where('artist', 'like', `%${req.query.search || ''}%`),
                  resp.where('cp_id', req.headers.user)

               },
            ).orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
               columns: contCol
            })
            
            // content = content.toJSON();
            // content = _.remove(content, function(item) {
            //    if(item.label.status != 0){
            //       return item
            //    }
            // });
         }
         else
            content = await Content.where('service_id', req.query.service_id)
            .where((resp)=> {
               resp
                  .where('title', 'like', `%${req.query.search || ''}%`)
                  .orWhere('old_content_id', 'like', `%${req.query.search || ''}%`)
            })
            .orderBy('id', 'DESC')
            .fetchPage({
               pageSize: pageSize,
               page: page,
               columns: contCol
            })
      }
      pagination = content.pagination;
      let i=0;
      content = content.toJSON();
      let contentData = [];
      let redisData = {};
      for(i ; i < content.length ; i++){
         redisData = JSON.parse(await redisCache.getAsyncData_Redis("label:"+content[i].label_id));
         if(req.headers.user && redisData.status!=1) /**In case of cp */ 
            continue;

         if(redisData && redisData.title) content[i]['label_title'] = redisData.title;
         redisData = JSON.parse(await redisCache.getAsyncData_Redis("cp:"+content[i].cp_id));
         if(redisData && redisData.cp_name) content[i]['cp_name'] = redisData.cp_name;
         contentData.push(content[i]);
      }
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: contentData, pagination: pagination },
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

const list_by_category = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let content = {}
      if (!req.query.search || req.query.search == '')
         content = await Content.where(
            'category_id',
            '=',
            req.query.category_id,
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         content = await Content.where(
            (res) => res.where('title', 'like', `%${req.query.search || ''}%`),
            res.where('category_id', '=', req.query.category_id),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: content, pagination: content.pagination },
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

const list_by_subcategory = async (req, res) => {
   try {
      let pageSize = req.query.pageSize ? req.query.pageSize : 10
      let page = req.query.page ? req.query.page : 1
      let content = {}
      if (!req.query.search || req.query.search == '')
         content = await Content.where(
            'sub_category_id',
            '=',
            req.query.sub_category_id,
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })
      else
         content = await Content.where(
            (res) => res.where('title', 'like', `%${req.query.search || ''}%`),
            res.where('sub_category_id', '=', req.query.sub_category_id),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: content, pagination: content.pagination },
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
      let oldContentId = req.body.old_content_id
      let serviceId = req.body.service_id
      let data = await Content.where('id', req.params.id).get()
      if (data.models.length) {
         data.models[0]
            .save(req.body, {
               method: 'update',
               patch: true,
            })
            .then((content) => {
               redisCache.setData_Redis('Content:'+oldContentId+'-'+serviceId,content.toJSON());
               return utils.sendJSONresponse(
                  res,
                  utils.Status.OK,
                  utils.AppMessages.OPERATION_SUCCESSFUL,
                  content,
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
            "content not found",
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
      const content = await new Content({ id: req.params.id }).destroy()

      if (!content)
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
         content,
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
   content: content,
   list: list,
   list_by_category: list_by_category,
   list_by_subcategory: list_by_subcategory,
   update: update,
   destroy: destroy,
}
