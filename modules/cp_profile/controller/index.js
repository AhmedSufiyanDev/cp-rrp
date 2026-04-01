const Cp = require('../model')
const User = require('../../user/model')
const {Label,LabelStore} = require('../../label/model');
const LabelService = require('../../label_service/model');
const utils = require('../../../helper/utils')
const gravatar = require('gravatar')
const bcrypt = require('bcryptjs')
const email = require('../../../helper/email')
const { setData_Redis } = require('../../../startup/redisCaching')

const store = async (req, res) => {
   try {
      let cp_id =  await new Cp().orderBy('id', 'DESC').fetch()
      cp_id = cp_id.toJSON()
      cp_id = cp_id.cp_id.slice(3);
      req.body.profile.cp_id = req.body.profile.category_id + req.body.profile.acquisition + (parseInt(cp_id) + 1)
      let user = await User.where('email', req.body.personal.email).get()
      if (user.models.length) {
         return utils.sendJSONresponse(
            res,
            utils.Status.BAD_REQUEST,
            utils.AppMessages.EMAIL_ALREADY_EXISTS,
            { email: utils.AppMessages.EMAIL_ALREADY_EXISTS },
         )
      } 
      else {
         let avatar = req.body.personal.avatar
         if (!req.body.personal.avatar)
            avatar = gravatar.url(req.body.personal.email, {
               s: '200',
               r: 'pg',
               d: 'mm',
            })
         const newUser = {
            email: req.body.personal.email,
            name: req.body.personal.name,
            password: req.body.personal.password,
            role: req.body.personal.role,
            address: req.body.personal.address,
            mobile: req.body.personal.mobile,
            status: req.body.personal.status,
            services: req.body.personal.services,
            avatar,
         }
         newUser.password = bcrypt.hashSync(newUser.password, 10)
         new User(newUser).save().then(async (user) => {
            try { 
               req.body.profile.user_id=user.attributes.id;
               let cpStore = await new Cp(req.body.profile).save();
               cpStore = cpStore.toJSON(); 
               if(cpStore.cp_id)
                  setData_Redis("cp:"+cpStore.cp_id,cpStore)
               
               // email.sendMail(req.body.personal.email, 'Welcome', `<div><div>Hi <b>${req.body.personal.name}</b></div><div>The password is : ${req.body.personal.password}</div></div>`)
               
               let labelData=req.body.label;

               // let label_share = labelData.label_share;
               // let rv_share = labelData.rv_share;
               // let consultant_share = labelData.consultant_share;
               // let old_label_id = labelData.old_label_id;
               // delete labelData.label_share;
               // delete labelData.rv_share;
               // delete labelData.consultant_share;
               // delete labelData.old_label_id;
               let lastLabelData =  await new Label().orderBy('id', 'DESC').first(); 
               lastLabelData = lastLabelData.toJSON(); 
            
               let labelIdPart = lastLabelData.label_id.split('-')[1].trim();
               labelIdPart = parseInt(labelIdPart) + 1; 
               let newLabelId = labelIdPart+'-'+labelData.label_category.trim()+labelData.acquisition.trim();
               labelData['label_id']=cpStore.cp_id+'-'+newLabelId; 
               labelData['cp_name']=cpStore.cp_name; 

               labelData['cp_id'] = cpStore.cp_id;
               let labelStore =  await new LabelStore(labelData).save()
               labelStore = labelStore.toJSON();
               if(labelStore.label_id)
                  setData_Redis("label:"+labelStore.label_id,labelStore)
               
               let labelServData={};
               labelServData['service_id']=6;
               labelServData['label_id']=labelData.label_id;
               labelServData['title']=labelData.title; 
               // labelServData['label_share']=label_share; 
               // labelServData['rv_share']=rv_share; 
               // labelServData['consultant_share']=consultant_share; 
               // labelServData['old_label_id']=old_label_id; 
               await new LabelService(labelServData).save();
            } 
            catch (err) {
               return utils.sendJSONresponse(
                  res,
                  utils.Status.INTERNAL_SERVER_ERROR,
                  err.message,
                  {},
               )
            }
            return utils.sendJSONresponse(
               res,
               utils.Status.CREATED,
               utils.AppMessages.OPERATION_SUCCESSFUL,
               {},
            )
         })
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

const update = async (req, res) => {
   try {
      let user = await User.where('id', req.body.profile.user_id).get(); //get by id
      if(!user){
         return utils.sendJSONresponse(
            res,
            utils.Status.OK,
            utils.AppMessages.DATA_NOT_FOUND,
            {},
         )
      }

      if (req.body.personal.password && req.body.personal.password != '')
         req.body.personal.password = bcrypt.hashSync(req.body.personal.password, 10)
      else delete req.body.personal.password;

      user.models[0].save(req.body.personal, {method: 'update', patch: true})
      .then(async (user) => {
         let data = await Cp.where('id', req.body.profile.id).get();
         delete req.body.profile.id;
         if (data.models.length) {
            data.models[0].save(req.body.profile, {method: 'update', patch: true,})
         }
         return utils.sendJSONresponse(
            res,
            utils.Status.OK,
            utils.AppMessages.OPERATION_SUCCESSFUL,
            user,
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
      
      
   } 
   catch (err) {
      return utils.sendJSONresponse(
         res,
         utils.Status.INTERNAL_SERVER_ERROR,
         err.message,
         {},
      )
   }
}

const cp_profile = async (req, res) => {
   try {
      const cp_profile = await new Cp({ id: req.params.id }).fetch({
         withRelated: ['user', 'reference', 'manager'],
      })
      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         cp_profile,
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
      let cp_profile = {}
      let label_id = ""
      if(req.query.sequence)
         label_id =  await new Label().orderBy('id', 'DESC').fetch()
      if (!req.query.search || req.query.search == '')
         cp_profile = await new Cp().orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['user', 'reference', 'manager'],
            //   withRelated: {
            //    'user': function (qb) {
            //      qb.where('name',  'like', `%${req.query.ab || ''}%`)
            //    }
            //  }
         })
      else if(req.query.search && req.query.ddList){ /** For searching in cp drowdown - (used in content usage rep) */
         cp_profile = await Cp.where((res) =>
            res
               .where('cp_email', 'like', `%${req.query.search || ''}%`)
               .orWhere('cp_name', 'like', `%${req.query.search || ''}%`)
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            columns: ['cp_name', 'cp_id', 'cp_email']
         })
      }
      else
         cp_profile = await Cp.where((res) =>
            res
               .where('cp_email', 'like', `%${req.query.search || ''}%`)
               .orWhere('cp_name', 'like', `%${req.query.search || ''}%`)
               .orWhere('provider_name', 'like', `%${req.query.search || ''}%`),
         ).orderBy('id', 'DESC').fetchPage({
            pageSize: pageSize,
            page: page,
            withRelated: ['user', 'reference', 'manager'],
         })

      return utils.sendJSONresponse(
         res,
         utils.Status.OK,
         utils.AppMessages.OPERATION_SUCCESSFUL,
         { resp: cp_profile, pagination: cp_profile.pagination,label_sequence:label_id
          },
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

// const update = async (req, res) => {
//    try {
//       let user = await User.where('email', req.body.personal.email).get();
//       if ()
//       let data = await Cp.where('id', req.params.id).get()
//       if (data.models.length) {
//          data.models[0]
//             .save(req.body, {
//                method: 'update',
//                patch: true,
//             })
//             .then((cp_profile) => {
//                return utils.sendJSONresponse(
//                   res,
//                   utils.Status.OK,
//                   utils.AppMessages.OPERATION_SUCCESSFUL,
//                   cp_profile,
//                )
//             })
//             .catch((err) => {
//                return utils.sendJSONresponse(
//                   res,
//                   err.message == 'EmptyResponse'
//                      ? utils.Status.OK
//                      : utils.Status.INTERNAL_SERVER_ERROR,
//                   err.message == 'EmptyResponse'
//                      ? utils.AppMessages.DATA_NOT_FOUND
//                      : err.message,
//                   {},
//                )
//             })
//       } else
//          return utils.sendJSONresponse(
//             res,
//             utils.Status.OK,
//             utils.AppMessages.DATA_NOT_FOUND,
//             {},
//          )
//    } catch (err) {
//       return utils.sendJSONresponse(
//          res,
//          utils.Status.INTERNAL_SERVER_ERROR,
//          err.message,
//          {},
//       )
//    }
// }
async function destroy(req, res) {
   try {
      const cp_profile = await new Cp({ id: req.params.id }).destroy()

      if (!cp_profile)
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
         cp_profile,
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
   cp_profile: cp_profile,
   list: list,
   update: update,
   destroy: destroy,
}
